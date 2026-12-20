"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from "react";
import {
  initialMenu,
  initialOrders,
  initialSpots,
  initialVendors,
  station,
  type MenuItem,
  type Order,
  type OrderEvent,
  type OrderStatus,
  type ParkingSpot,
  type Vendor,
} from "@/lib/data";
import { isCloudMode, supabase } from "@/lib/supabase";

type NewOrder = Omit<Order, "id" | "orderCode" | "otp" | "status" | "createdAt" | "history">;

type StoreContextValue = {
  vendors: Vendor[];
  menu: MenuItem[];
  spots: ParkingSpot[];
  orders: Order[];
  ready: boolean;
  cloudMode: boolean;
  error: string | null;
  createOrder: (order: NewOrder) => Promise<Order>;
  updateOrder: (id: string, status: OrderStatus, note?: string) => Promise<void>;
  cancelOrder: (id: string, reason: string) => Promise<void>;
  toggleVendor: (id: string, active: boolean) => void;
  updateVendor: (id: string, changes: Partial<Vendor>) => void;
  updateMenuItem: (id: string, changes: Partial<MenuItem>) => void;
  addVendor: (vendor: Vendor) => void;
  addMenuItem: (item: MenuItem) => void;
  addSpot: (spot: ParkingSpot) => void;
};

type Snapshot = { vendors: Vendor[]; menu: MenuItem[]; spots: ParkingSpot[]; orders: Order[] };
const STORAGE_KEY = "charge-dine-demo-v2";
const LEGACY_STORAGE_KEY = "charge-dine-demo-v1";
const StoreContext = createContext<StoreContextValue | null>(null);

function readSnapshot(raw: string | null): Snapshot | null {
  if (!raw) return null;
  try {
    const parsed = JSON.parse(raw) as Partial<Snapshot>;
    if (!Array.isArray(parsed.vendors) || !Array.isArray(parsed.menu) || !Array.isArray(parsed.orders)) {
      return null;
    }
    return {
      vendors: parsed.vendors,
      menu: parsed.menu,
      spots: Array.isArray(parsed.spots) ? parsed.spots : initialSpots,
      orders: parsed.orders,
    };
  } catch {
    return null;
  }
}

function migrateLegacySnapshot(snapshot: Snapshot): Snapshot {
  const currentPrices = new Map(initialMenu.map((item) => [item.id, item.price]));
  const convertPrice = (id: string, price: number) => currentPrices.get(id) ?? Math.round(price * 20);
  const menu = snapshot.menu.map((item) => ({ ...item, price: convertPrice(item.id, item.price) }));
  const orders = snapshot.orders.map((order) => {
    const items = order.items.map((item) => ({ ...item, price: convertPrice(item.menuItemId, item.price) }));
    const subtotal = items.reduce((sum, item) => sum + item.price * item.quantity, 0);
    const deliveryFee = order.source === "restaurant" ? 70 : 0;
    return { ...order, items, subtotal, deliveryFee, total: subtotal + deliveryFee };
  });
  return { ...snapshot, menu, orders };
}

function fromRemoteOrder(row: Record<string, unknown>, itemRows: Record<string, unknown>[]): Order {
  const historyRows = Array.isArray(row.status_history)
    ? (row.status_history as Record<string, unknown>[]).sort((a, b) => String(a.created_at).localeCompare(String(b.created_at)))
    : [];
  return {
    id: String(row.id),
    orderCode: String(row.order_code),
    otp: String(row.otp),
    status: row.status as OrderStatus,
    vendorId: String(row.vendor_id),
    vendorName: String(row.vendor_name),
    source: row.vendor_kind as Vendor["kind"],
    vehiclePlate: String(row.vehicle_plate),
    vehicleColor: String(row.vehicle_color),
    parkingSpot: String(row.parking_spot_label),
    stationName: String(row.station_name),
    createdAt: String(row.created_at),
    items: itemRows.map((item) => ({
      menuItemId: String(item.menu_item_id),
      name: String(item.menu_item_name),
      price: Number(item.price),
      quantity: Number(item.quantity),
      instructions: String(item.instructions ?? ""),
    })),
    subtotal: Number(row.subtotal),
    deliveryFee: Number(row.delivery_fee),
    total: Number(row.total),
    instructions: String(row.instructions ?? ""),
    history: historyRows.map((event) => ({
      status: event.status as OrderStatus,
      at: String(event.created_at),
      note: event.note ? String(event.note) : undefined,
    })),
    cancelReason: row.cancel_reason ? String(row.cancel_reason) : undefined,
  };
}

export function StoreProvider({ children }: { children: ReactNode }) {
  const [vendors, setVendors] = useState(initialVendors);
  const [menu, setMenu] = useState(initialMenu);
  const [spots, setSpots] = useState(initialSpots);
  const [orders, setOrders] = useState(initialOrders);
  const [ready, setReady] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const fetchRemoteOrders = useCallback(async () => {
    const client = supabase;
    if (!client) return;
    const { data, error: fetchError } = await client
      .from("orders")
      .select("*, order_items(*), status_history(*)")
      .order("created_at", { ascending: false });
    if (fetchError) throw fetchError;
    if (!data?.length) return;
    setOrders(data.map((row) => fromRemoteOrder(
      row as unknown as Record<string, unknown>,
      (row.order_items ?? []) as unknown as Record<string, unknown>[],
    )));
  }, []);

  useEffect(() => {
    const client = supabase;
    const initialize = window.setTimeout(() => {
      const savedSnapshot = readSnapshot(window.localStorage.getItem(STORAGE_KEY));
      const legacySnapshot = savedSnapshot ? null : readSnapshot(window.localStorage.getItem(LEGACY_STORAGE_KEY));
      const snapshot = savedSnapshot ?? (legacySnapshot ? migrateLegacySnapshot(legacySnapshot) : null);
      if (snapshot) {
        setVendors(snapshot.vendors);
        setMenu(snapshot.menu);
        setSpots(snapshot.spots);
        setOrders(snapshot.orders);
      }
      setReady(true);
    }, 0);
    if (!client) return () => window.clearTimeout(initialize);
    const load = async () => {
      try {
        const [vendorResult, menuResult, spotResult] = await Promise.all([
          client.from("vendors").select("*").order("name"),
          client.from("menu_items").select("*").order("name"),
          client.from("parking_spots").select("*").order("label"),
        ]);
        if (vendorResult.error) throw vendorResult.error;
        if (menuResult.error) throw menuResult.error;
        if (spotResult.error) throw spotResult.error;
        if (vendorResult.data?.length) {
          setVendors(vendorResult.data.map((row) => ({
            id: row.id,
            name: row.name,
            kind: row.kind,
            cuisine: row.cuisine,
            rating: Number(row.rating),
            lat: Number(row.lat),
            lng: Number(row.lng),
            eta: row.eta,
            image: row.image,
            address: row.address,
            active: row.active,
          })));
        }
        if (menuResult.data?.length) {
          setMenu(menuResult.data.map((row) => ({
            id: row.id,
            vendorId: row.vendor_id,
            name: row.name,
            description: row.description,
            category: row.category,
            price: Number(row.price),
            image: row.image,
            prepMinutes: row.prep_minutes,
            available: row.available,
          })));
        }
        if (spotResult.data?.length) {
          setSpots(spotResult.data.map((row) => ({
            id: row.id,
            stationId: row.station_id,
            label: row.label,
            occupied: row.occupied,
            lat: Number(row.lat),
            lng: Number(row.lng),
          })));
        }
        await fetchRemoteOrders();
      } catch (loadError) {
        setError(loadError instanceof Error ? loadError.message : "Could not load Supabase data.");
      }
    };
    void load();
    const channel = client
      .channel("charge-dine-live-orders")
      .on("postgres_changes", { event: "*", schema: "public", table: "orders" }, () => {
        void fetchRemoteOrders().catch((loadError: unknown) =>
          setError(loadError instanceof Error ? loadError.message : "Live order refresh failed."),
        );
      })
      .on("postgres_changes", { event: "*", schema: "public", table: "order_items" }, () => {
        void fetchRemoteOrders().catch((loadError: unknown) =>
          setError(loadError instanceof Error ? loadError.message : "Live order refresh failed."),
        );
      })
      .on("postgres_changes", { event: "*", schema: "public", table: "status_history" }, () => {
        void fetchRemoteOrders().catch((loadError: unknown) =>
          setError(loadError instanceof Error ? loadError.message : "Live order history refresh failed."),
        );
      })
      .subscribe((status) => {
        if (status === "CHANNEL_ERROR") setError("Supabase Realtime could not connect. Check your project settings.");
      });
    return () => {
      window.clearTimeout(initialize);
      void client.removeChannel(channel);
    };
  }, [fetchRemoteOrders]);

  useEffect(() => {
    if (!ready || isCloudMode) return;
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify({ vendors, menu, spots, orders }));
  }, [vendors, menu, spots, orders, ready]);

  useEffect(() => {
    if (isCloudMode) return;
    const onStorage = (event: StorageEvent) => {
      if (event.key !== STORAGE_KEY || !event.newValue) return;
      const snapshot = readSnapshot(event.newValue);
      if (!snapshot) return;
      setVendors(snapshot.vendors);
      setMenu(snapshot.menu);
      setSpots(snapshot.spots);
      setOrders(snapshot.orders);
    };
    window.addEventListener("storage", onStorage);
    return () => window.removeEventListener("storage", onStorage);
  }, []);

  const createOrder = useCallback(async (input: NewOrder) => {
    setError(null);
    const now = new Date().toISOString();
    const code = `CD-${Math.floor(1000 + Math.random() * 9000)}`;
    const created: Order = {
      ...input,
      id: crypto.randomUUID(),
      orderCode: code,
      otp: String(Math.floor(100000 + Math.random() * 900000)),
      status: "notified",
      createdAt: now,
      history: [
        { status: "placed", at: now },
        { status: "notified", at: now, note: "Vendor notified" },
      ],
    };
    if (supabase) {
      const { error: insertError } = await supabase.from("orders").insert({
        id: created.id,
        order_code: created.orderCode,
        otp: created.otp,
        status: created.status,
        vendor_id: created.vendorId,
        vendor_name: created.vendorName,
        vendor_kind: created.source,
        vehicle_plate: created.vehiclePlate,
        vehicle_color: created.vehicleColor,
        parking_spot_label: created.parkingSpot,
        station_name: created.stationName,
        subtotal: created.subtotal,
        delivery_fee: created.deliveryFee,
        total: created.total,
        instructions: created.instructions,
        created_at: now,
      });
      if (insertError) throw insertError;
      const { error: itemsError } = await supabase.from("order_items").insert(created.items.map((item) => ({
        order_id: created.id,
        menu_item_id: item.menuItemId,
        menu_item_name: item.name,
        price: item.price,
        quantity: item.quantity,
        instructions: item.instructions ?? "",
      })));
      if (itemsError) throw itemsError;
      const { error: historyError } = await supabase.from("status_history").insert(created.history.map((event) => ({
        order_id: created.id,
        status: event.status,
        note: event.note ?? "",
        created_at: event.at,
      })));
      if (historyError) throw historyError;
      const { error: vehicleError } = await supabase.from("vehicles").insert({
        id: `vehicle-${crypto.randomUUID()}`,
        registration: created.vehiclePlate,
        color: created.vehicleColor,
      });
      if (vehicleError) throw vehicleError;
      const { error: notificationError } = await supabase.from("notifications").insert({
        vendor_id: created.vendorId,
        order_id: created.id,
        type: "new_order",
        message: `New order ${created.orderCode}`,
      });
      if (notificationError) throw notificationError;
    }
    setOrders((current) => [created, ...current.filter((order) => order.id !== created.id)]);
    return created;
  }, []);

  const updateOrder = useCallback(async (id: string, status: OrderStatus, note?: string) => {
    setError(null);
    const event: OrderEvent = { status, at: new Date().toISOString(), note };
    if (supabase) {
      const { error: updateError } = await supabase
        .from("orders")
        .update({ status, ...(status === "cancelled" ? { cancel_reason: note ?? "" } : {}) })
        .eq("id", id);
      if (updateError) throw updateError;
      const { error: historyError } = await supabase.from("status_history").insert({
        order_id: id,
        status,
        note: note ?? "",
        created_at: event.at,
      });
      if (historyError) throw historyError;
    }
    setOrders((current) => current.map((order) =>
      order.id === id ? { ...order, status, history: [...order.history, event], ...(status === "cancelled" ? { cancelReason: note } : {}) } : order,
    ));
  }, []);

  const cancelOrder = useCallback((id: string, reason: string) => updateOrder(id, "cancelled", reason), [updateOrder]);
  const toggleVendor = useCallback((id: string, active: boolean) => {
    setVendors((current) => current.map((vendor) => vendor.id === id ? { ...vendor, active } : vendor));
    if (supabase) {
      void supabase.from("vendors").update({ active }).eq("id", id).then(({ error: writeError }) => {
        if (writeError) setError(writeError.message);
      });
    }
  }, []);
  const updateVendor = useCallback((id: string, changes: Partial<Vendor>) => {
    setVendors((current) => current.map((vendor) => vendor.id === id ? { ...vendor, ...changes } : vendor));
    if (supabase) void supabase.from("vendors").update({
      ...(changes.name ? { name: changes.name } : {}),
      ...(changes.kind ? { kind: changes.kind } : {}),
      ...(changes.cuisine ? { cuisine: changes.cuisine } : {}),
      ...(typeof changes.lat === "number" ? { lat: changes.lat } : {}),
      ...(typeof changes.lng === "number" ? { lng: changes.lng } : {}),
      ...(typeof changes.eta === "number" ? { eta: changes.eta } : {}),
      ...(changes.address ? { address: changes.address } : {}),
      ...(typeof changes.active === "boolean" ? { active: changes.active } : {}),
    }).eq("id", id).then(({ error: writeError }) => {
      if (writeError) setError(writeError.message);
    });
  }, []);
  const updateMenuItem = useCallback((id: string, changes: Partial<MenuItem>) => {
    setMenu((current) => current.map((item) => item.id === id ? { ...item, ...changes } : item));
    if (supabase && typeof changes.available === "boolean") {
      void supabase.from("menu_items").update({ available: changes.available }).eq("id", id).then(({ error: writeError }) => {
        if (writeError) setError(writeError.message);
      });
    }
  }, []);
  const addVendor = useCallback((vendor: Vendor) => {
    setVendors((current) => [...current, vendor]);
    if (supabase) void supabase.from("vendors").insert({
      id: vendor.id, name: vendor.name, kind: vendor.kind, cuisine: vendor.cuisine,
      rating: vendor.rating, lat: vendor.lat, lng: vendor.lng, eta: vendor.eta,
      image: vendor.image, address: vendor.address, active: vendor.active,
    }).then(({ error: writeError }) => {
      if (writeError) setError(writeError.message);
    });
  }, []);
  const addMenuItem = useCallback((item: MenuItem) => {
    setMenu((current) => [...current, item]);
    if (supabase) void supabase.from("menu_items").insert({
      id: item.id, vendor_id: item.vendorId, name: item.name, description: item.description,
      category: item.category, price: item.price, image: item.image,
      prep_minutes: item.prepMinutes, available: item.available,
    }).then(({ error: writeError }) => {
      if (writeError) setError(writeError.message);
    });
  }, []);
  const addSpot = useCallback((spot: ParkingSpot) => {
    setSpots((current) => [...current, spot]);
    if (supabase) void supabase.from("parking_spots").insert({
      id: spot.id, station_id: spot.stationId, label: spot.label,
      occupied: spot.occupied, lat: spot.lat, lng: spot.lng,
    }).then(({ error: writeError }) => {
      if (writeError) setError(writeError.message);
    });
  }, []);

  const value = useMemo(() => ({
    vendors, menu, spots, orders, ready, cloudMode: isCloudMode, error,
    createOrder, updateOrder, cancelOrder, toggleVendor, updateVendor, updateMenuItem, addVendor, addMenuItem, addSpot,
  }), [vendors, menu, spots, orders, ready, error, createOrder, updateOrder, cancelOrder, toggleVendor, updateVendor, updateMenuItem, addVendor, addMenuItem, addSpot]);

  return <StoreContext.Provider value={value}>{children}</StoreContext.Provider>;
}

export function useStore() {
  const value = useContext(StoreContext);
  if (!value) throw new Error("useStore must be used inside StoreProvider.");
  return value;
}

export { station };
