"use client";

import dynamic from "next/dynamic";
import Image from "next/image";
import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import {
  ArrowLeft, ArrowRight, BadgeCheck, BatteryCharging, Check, ChevronDown, Clock3,
  MapPin, Minus, Plus, ShieldCheck, ShoppingBag, Sparkles, Star, Truck, UtensilsCrossed,
} from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { useStore } from "@/lib/store";
import { distanceKm, money, orderStages, station, type MenuItem, type Order, type Vendor } from "@/lib/data";

const StationMap = dynamic(() => import("@/components/StationMap"), {
  ssr: false,
  loading: () => <div className="h-full min-h-[340px] animate-pulse rounded-2xl bg-slate-100" />,
});

const colors = ["Midnight blue", "Pearl white", "Silver", "Forest green", "Crimson", "Black"];

function FoodCard({ item, vendor, quantity, onAdd, onRemove }: {
  item: MenuItem;
  vendor: Vendor;
  quantity: number;
  onAdd: () => void;
  onRemove: () => void;
}) {
  return (
    <article className="group overflow-hidden rounded-2xl border border-slate-200 bg-white transition hover:-translate-y-0.5 hover:border-cyan-200">
      <div className="relative h-40 overflow-hidden">
        <Image src={item.image} alt={item.name} fill sizes="(max-width: 700px) 90vw, 320px" className="object-cover transition duration-500 group-hover:scale-105" unoptimized />
        <div className="absolute left-3 top-3 flex gap-2">
          <Badge className="border-black/10 bg-white/95 text-slate-950 backdrop-blur-md">{item.category}</Badge>
        </div>
        <span className="absolute bottom-3 right-3 flex items-center gap-1 rounded-full bg-white/95 px-2.5 py-1 text-[11px] text-slate-700 backdrop-blur-md"><Clock3 size={12} /> {item.prepMinutes} min</span>
      </div>
      <div className="p-4">
        <div className="flex items-start justify-between gap-3">
          <div className="min-w-0"><h3 className="truncate text-sm font-semibold text-slate-950">{item.name}</h3><p className="mt-1 line-clamp-2 min-h-9 text-xs leading-5 text-slate-500">{item.description}</p></div>
          <span className="shrink-0 text-sm font-semibold text-slate-950">{money(item.price)}</span>
        </div>
        <div className="mt-3 flex items-center justify-between border-t border-slate-200 pt-3">
          <span className="truncate text-[11px] text-slate-500">{vendor.name}</span>
          {quantity > 0 ? (
            <div className="flex items-center gap-2 rounded-xl border border-cyan-200 bg-cyan-50 p-1">
              <button onClick={onRemove} aria-label={`Remove one ${item.name}`} className="flex h-7 w-7 items-center justify-center rounded-lg text-cyan-800 hover:bg-slate-100"><Minus size={14} /></button>
              <span className="min-w-4 text-center text-xs font-semibold text-slate-950">{quantity}</span>
              <button onClick={onAdd} aria-label={`Add one ${item.name}`} className="flex h-7 w-7 items-center justify-center rounded-lg text-cyan-800 hover:bg-slate-100"><Plus size={14} /></button>
            </div>
          ) : (
            <button onClick={onAdd} disabled={!item.available} className="flex h-9 items-center gap-1.5 rounded-xl bg-cyan-300 px-3 text-xs font-semibold text-slate-950 transition hover:bg-cyan-200 disabled:bg-slate-200 disabled:text-slate-600">
              <Plus size={14} /> {item.available ? "Add" : "Sold out"}
            </button>
          )}
        </div>
      </div>
    </article>
  );
}

function OrderTracker({ order }: { order: Order }) {
  const stageIndex = orderStages.findIndex((stage) => stage.status === order.status);
  const terminal = ["delivered", "rejected", "cancelled"].includes(order.status);
  const headline = {
    placed: "Your order has been placed.",
    notified: "The vendor has your order.",
    accepted: "Your order is confirmed.",
    preparing: "Your meal is being prepared.",
    ready: "Your order is ready for delivery.",
    out_for_delivery: "Your order is on its way.",
    delivered: "Your order has been delivered.",
    rejected: "This vendor couldn't accept your order.",
    cancelled: "Your order has been cancelled.",
  }[order.status];
  const codeHint = order.status === "delivered"
    ? "Delivery verified"
    : order.status === "rejected" || order.status === "cancelled"
      ? "No handoff needed"
      : order.status === "out_for_delivery"
        ? "Share with your courier"
        : "Keep this code private";
  return (
    <Card className="overflow-hidden border-cyan-100">
      <div className="flex flex-wrap items-start justify-between gap-4 border-b border-slate-200 bg-cyan-50 p-5 sm:p-6">
        <div><Badge className="mb-2 border-emerald-100 bg-emerald-50 text-emerald-800"><span className="mr-1.5 h-1.5 w-1.5 rounded-full bg-emerald-300" /> ORDER {order.orderCode}</Badge><h2 className="text-xl font-semibold text-slate-950">{headline}</h2><p className="mt-1 text-sm text-cyan-950">{order.vendorName} · {order.parkingSpot} · {money(order.total)}</p></div>
        <div className="min-w-[155px] rounded-xl border border-emerald-100 bg-emerald-50 px-4 py-3 text-center">
          <span className="block text-[10px] font-semibold tracking-[.18em] text-emerald-800">HANDOFF CODE</span>
          <span className="mt-1 block font-mono text-2xl font-bold tracking-[.2em] text-emerald-800">{order.otp}</span>
          <span className="mt-1 block text-[10px] text-slate-600">{codeHint}</span>
        </div>
      </div>
      <CardContent className="p-5 sm:p-6">
        <div className="mb-5 flex items-center gap-2 text-sm text-slate-700"><Truck size={16} className="text-cyan-700" /> For <strong className="font-semibold text-slate-950">{order.vehiclePlate}</strong> · {order.vehicleColor}</div>
        <div className="grid gap-0 sm:grid-cols-7">
          {orderStages.map((stage, index) => {
            const past = terminal ? order.status === "delivered" : index < stageIndex;
            const current = index === stageIndex && !terminal;
            const completed = past || (order.status === "delivered" && index <= stageIndex);
            return (
              <div key={stage.status} className="relative flex gap-3 pb-4 sm:flex-col sm:items-center sm:pb-0 sm:text-center">
                {index < orderStages.length - 1 && <span className={`absolute left-[13px] top-7 h-[calc(100%-22px)] w-px sm:left-[calc(50%+15px)] sm:top-[13px] sm:h-px sm:w-[calc(100%-30px)] ${completed ? "bg-emerald-300/70" : "bg-slate-200"}`} />}
                <span className={`relative z-10 flex h-7 w-7 shrink-0 items-center justify-center rounded-full border ${completed ? "border-emerald-300 bg-emerald-300 text-slate-950" : current ? "border-cyan-300 bg-cyan-50 text-cyan-800 ring-4 ring-cyan-300/10" : "border-slate-300 bg-slate-100 text-slate-600"}`}>
                  {completed ? <Check size={14} /> : <span className="text-[10px] font-bold">{index + 1}</span>}
                </span>
                <span className={`pt-1 text-xs sm:mt-2 sm:px-1 sm:pt-0 ${current ? "font-semibold text-cyan-800" : completed ? "text-emerald-800" : "text-slate-500"}`}>{stage.label}</span>
              </div>
            );
          })}
        </div>
        {order.status === "cancelled" && <p className="mt-4 rounded-lg bg-rose-50 px-3 py-2 text-sm text-rose-800">Order cancelled: {order.cancelReason || "Please contact the vendor."}</p>}
        {order.status === "rejected" && <p className="mt-4 rounded-lg bg-rose-50 px-3 py-2 text-sm text-rose-800">The vendor could not accept this order. Your payment was not captured.</p>}
      </CardContent>
    </Card>
  );
}

function OrderSourceCard({ image, title, detail, note, icon: Icon, onClick, disabled = false }: {
  image?: string;
  title: string;
  detail: string;
  note: string;
  icon: typeof UtensilsCrossed;
  onClick: () => void;
  disabled?: boolean;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      disabled={disabled}
      className="group overflow-hidden rounded-[26px] border border-slate-200 bg-white text-left shadow-[0_12px_36px_rgba(27,65,57,.07)] transition hover:-translate-y-1 hover:border-emerald-300 hover:shadow-[0_18px_42px_rgba(27,65,57,.13)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-600 focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-55"
    >
      <div className="relative h-44 overflow-hidden bg-emerald-50">
        {image && <Image src={image} alt="" fill sizes="(max-width: 700px) 90vw, 520px" className="object-cover transition duration-500 group-hover:scale-105" unoptimized />}
        <span className="absolute left-4 top-4 flex h-11 w-11 items-center justify-center rounded-2xl bg-white/95 text-emerald-800 shadow-sm"><Icon size={20} /></span>
      </div>
      <div className="flex items-start justify-between gap-4 p-5 sm:p-6">
        <span>
          <span className="block text-lg font-semibold text-slate-950">{title}</span>
          <span className="mt-2 block text-sm leading-6 text-slate-600">{detail}</span>
          <span className="mt-4 block text-xs font-semibold text-emerald-800">{note}</span>
        </span>
        <span className="mt-1 flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-emerald-50 text-emerald-800 transition group-hover:bg-emerald-700 group-hover:text-white"><ArrowRight size={17} /></span>
      </div>
    </button>
  );
}

export default function CustomerPage() {
  const { vendors, menu, spots, createOrder, orders, ready, error } = useStore();
  const [selectedSpot, setSelectedSpot] = useState("A01");
  const [plate, setPlate] = useState("");
  const [color, setColor] = useState(colors[0]);
  const [mode, setMode] = useState<"cafe" | "restaurant">("cafe");
  const [selectedVendor, setSelectedVendor] = useState("cafe-current");
  const [quantities, setQuantities] = useState<Record<string, number>>({});
  const [instructions, setInstructions] = useState("");
  const [activeOrderId, setActiveOrderId] = useState<string | null>(null);
  const [placing, setPlacing] = useState(false);
  const [formError, setFormError] = useState("");
  const [category, setCategory] = useState("All");
  const [orderChoice, setOrderChoice] = useState<"welcome" | "menu">("welcome");

  useEffect(() => {
    const timer = window.setTimeout(() => {
      const query = new URLSearchParams(window.location.search);
      const spot = query.get("spot");
      const stationId = query.get("station");
      const orderId = query.get("order");
      if (spot && spots.some((item) => item.label === spot)) setSelectedSpot(spot);
      if (orderId) setActiveOrderId(orderId);
      if (stationId && stationId !== station.id) setFormError("This QR code points to a different station. Voltway Riverfront is selected for this demo.");
    }, 0);
    return () => window.clearTimeout(timer);
  }, [spots]);

  const nearbyRestaurants = useMemo(() => vendors
    .filter((vendor) => vendor.kind === "restaurant" && vendor.active)
    .map((vendor) => ({ ...vendor, distance: distanceKm(station.lat, station.lng, vendor.lat, vendor.lng) }))
    .filter((vendor) => vendor.distance <= 5)
    .sort((a, b) => a.distance - b.distance), [vendors]);
  const activeVendor = vendors.find((vendor) => vendor.id === selectedVendor) ?? vendors[0];
  const cafeVendor = vendors.find((vendor) => vendor.kind === "cafe" && vendor.active);
  const visibleMenu = (activeVendor?.active ? menu : []).filter((item) =>
    item.vendorId === selectedVendor && (category === "All" || item.category === category),
  );
  const categories = ["All", ...new Set(menu.filter((item) => item.vendorId === selectedVendor).map((item) => item.category))];
  const cartItems = menu.filter((item) => quantities[item.id] > 0);
  const subtotal = cartItems.reduce((sum, item) => sum + item.price * quantities[item.id], 0);
  const deliveryFee = mode === "restaurant" && cartItems.length ? 70 : 0;
  const cartCount = Object.values(quantities).reduce((sum, quantity) => sum + quantity, 0);
  const activeOrder = orders.find((order) => order.id === activeOrderId);

  const chooseVendor = (vendor: Vendor, vendorMode: "cafe" | "restaurant") => {
    setSelectedVendor(vendor.id);
    setMode(vendorMode);
    setCategory("All");
    setQuantities({});
  };
  const startOrdering = (source: "cafe" | "restaurant") => {
    const vendor = source === "cafe" ? cafeVendor : nearbyRestaurants[0];
    if (!vendor) {
      setFormError(source === "cafe" ? "The station café is not available right now." : "There are no nearby restaurants available right now.");
      return;
    }
    setFormError("");
    chooseVendor(vendor, source);
    setOrderChoice("menu");
  };
  const setQuantity = (item: MenuItem, amount: number) => {
    setQuantities((current) => ({ ...current, [item.id]: Math.max(0, (current[item.id] ?? 0) + amount) }));
  };
  const placeOrder = async () => {
    setFormError("");
    if (!plate.trim()) return setFormError("Enter your vehicle registration so your courier can find you.");
    if (!cartItems.length) return setFormError("Add at least one item to your order.");
    if (!activeVendor) return setFormError("Select an available vendor.");
    if (!activeVendor.active) return setFormError("This vendor is paused. Choose another café or restaurant.");
    setPlacing(true);
    try {
      const order = await createOrder({
        vendorId: activeVendor.id,
        vendorName: activeVendor.name,
        source: mode,
        vehiclePlate: plate.trim().toUpperCase(),
        vehicleColor: color,
        parkingSpot: selectedSpot,
        stationName: station.name,
        items: cartItems.map((item) => ({
          menuItemId: item.id, name: item.name, price: item.price, quantity: quantities[item.id],
        })),
        subtotal,
        deliveryFee,
        total: subtotal + deliveryFee,
        instructions,
      });
      setActiveOrderId(order.id);
      window.history.replaceState(
        window.history.state,
        "",
        `/customer?station=${station.id}&spot=${encodeURIComponent(selectedSpot)}&order=${encodeURIComponent(order.id)}`,
      );
      setQuantities({});
      setInstructions("");
      window.scrollTo({ top: 0, behavior: "smooth" });
    } catch (placeError) {
      setFormError(placeError instanceof Error ? `Order could not be saved: ${placeError.message}` : "Order could not be saved. Check your connection.");
    } finally {
      setPlacing(false);
    }
  };

  if (!ready) return <main className="mx-auto min-h-screen max-w-7xl px-5 py-12"><div className="h-72 animate-pulse rounded-3xl bg-slate-100" /></main>;
  return (
    <main className="mx-auto min-h-screen max-w-[1440px] px-5 pb-20 pt-8 sm:px-8">
      {activeOrder && <div className="mb-7"><OrderTracker order={activeOrder} /></div>}
      {error && <div role="alert" className="mb-5 rounded-xl border border-rose-200 bg-rose-50 p-3 text-sm text-rose-800">Live data notice: {error}</div>}
      {formError && orderChoice === "welcome" && <div role="alert" className="mb-5 rounded-xl border border-rose-200 bg-rose-50 p-3 text-sm text-rose-800">{formError}</div>}
      {activeOrderId && !activeOrder && <div role="alert" className="mb-5 rounded-xl border border-amber-200 bg-amber-50 p-3 text-sm text-amber-950">This order isn’t available in this browser. Demo orders are saved in the browser where they were placed; use that browser to track this order, or connect Supabase for cross-device updates.</div>}
      {orderChoice === "welcome" ? (
        <section className="mx-auto max-w-5xl py-5 sm:py-10">
          <div className="mb-8 flex flex-wrap items-end justify-between gap-4">
            <div>
              <Link href="/" className="mb-4 inline-flex items-center gap-2 text-xs font-medium text-slate-600 hover:text-emerald-900"><ArrowLeft size={14} /> Back to home</Link>
              <p className="text-xs font-semibold tracking-[.18em] text-emerald-800">{station.name.toUpperCase()} · SPOT {selectedSpot}</p>
              <h1 className="mt-2 text-3xl font-semibold tracking-tight text-slate-950 sm:text-5xl">Welcome. What sounds good?</h1>
              <p className="mt-3 max-w-2xl text-sm leading-6 text-slate-600 sm:text-base">Choose a station café favorite or order from a nearby restaurant. We’ll bring it to your vehicle with care.</p>
            </div>
            <Badge className="border-emerald-200 bg-emerald-50 text-emerald-900"><span className="mr-1.5 h-1.5 w-1.5 rounded-full bg-emerald-600" /> 8 chargers available</Badge>
          </div>
          <div className="grid gap-5 md:grid-cols-2">
            <OrderSourceCard
              image={cafeVendor?.image}
              title="Order from the café"
              detail="Fresh coffee, bakery treats, and nourishing bowls from inside the station."
              note={cafeVendor ? `${cafeVendor.name} · about ${cafeVendor.eta} min` : "Currently unavailable"}
              icon={UtensilsCrossed}
              onClick={() => startOrdering("cafe")}
              disabled={!cafeVendor}
            />
            <OrderSourceCard
              image={nearbyRestaurants[0]?.image}
              title="Order from a restaurant"
              detail="Explore nearby restaurant menus, ratings, and delivery times within 5 km."
              note={`${nearbyRestaurants.length} nearby partners`}
              icon={MapPin}
              onClick={() => startOrdering("restaurant")}
              disabled={!nearbyRestaurants.length}
            />
          </div>
          <p className="mt-6 flex items-start gap-2 rounded-2xl bg-emerald-50 px-4 py-3 text-sm leading-6 text-emerald-950">
            <ShieldCheck size={17} className="mt-1 shrink-0 text-emerald-800" />
            Every order is handled with care. Your vehicle details help the courier find you, and your handoff code stays private to your order.
          </p>
        </section>
      ) : (
      <div className="grid items-start gap-6 xl:grid-cols-[minmax(0,1fr)_360px]">
        <div className="min-w-0">
          <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
            <Button variant="ghost" size="sm" onClick={() => setOrderChoice("welcome")}><ArrowLeft size={15} /> Change order type</Button>
            <p className="text-sm font-medium text-slate-600">Ordering from <span className="font-semibold text-emerald-900">{mode === "cafe" ? "the station café" : "a nearby restaurant"}</span></p>
          </div>
          <Card className="mb-7">
            <CardHeader className="flex-row items-center justify-between">
              <div><CardTitle className="flex items-center gap-2"><span className="flex h-8 w-8 items-center justify-center rounded-lg bg-cyan-50 text-cyan-800"><BatteryCharging size={17} /></span> Your charging bay</CardTitle><p className="mt-1 text-xs text-slate-500">We’ll bring your order right to your vehicle.</p></div>
              <Badge className="border-cyan-100 bg-cyan-50 text-cyan-800"><MapPin size={11} className="mr-1" /> {station.name}</Badge>
            </CardHeader>
            <CardContent className="grid gap-4 sm:grid-cols-3">
              <label className="block"><span className="mb-2 block text-xs font-medium text-slate-600">Vehicle registration</span><input value={plate} onChange={(event) => setPlate(event.target.value)} placeholder="e.g. EV 2048" maxLength={12} className="h-11 w-full rounded-xl border border-slate-300 bg-white px-3 text-sm text-slate-950 outline-none placeholder:text-slate-600 focus:border-cyan-300/60" /></label>
              <label className="block"><span className="mb-2 block text-xs font-medium text-slate-600">Vehicle color</span><span className="relative block"><select value={color} onChange={(event) => setColor(event.target.value)} className="h-11 w-full appearance-none rounded-xl border border-slate-300 bg-white px-3 pr-9 text-sm text-slate-950 outline-none focus:border-cyan-300/60">{colors.map((value) => <option key={value}>{value}</option>)}</select><ChevronDown size={15} className="pointer-events-none absolute right-3 top-3.5 text-slate-500" /></span></label>
              <label className="block"><span className="mb-2 block text-xs font-medium text-slate-600">Parking spot</span><span className="relative block"><select value={selectedSpot} onChange={(event) => setSelectedSpot(event.target.value)} className="h-11 w-full appearance-none rounded-xl border border-slate-300 bg-white px-3 pr-9 text-sm text-slate-950 outline-none focus:border-cyan-300/60">{spots.map((spot) => <option key={spot.id} value={spot.label}>{spot.label}{spot.occupied ? " · in use" : ""}</option>)}</select><ChevronDown size={15} className="pointer-events-none absolute right-3 top-3.5 text-slate-500" /></span></label>
            </CardContent>
          </Card>

          <div className="mb-5 flex flex-wrap items-end justify-between gap-4">
            <div><p className="text-xs font-semibold tracking-[.2em] text-slate-500">PICK YOUR PIT STOP</p><h2 className="mt-1 text-2xl font-semibold text-slate-950">What sounds good?</h2></div>
            <Button variant="outline" size="sm" onClick={() => setOrderChoice("welcome")}>Choose another menu</Button>
          </div>

          {mode === "restaurant" && <div className="mb-5 flex gap-3 overflow-x-auto pb-2 scrollbar-thin">
            {nearbyRestaurants.map((vendor) => (
              <button key={vendor.id} onClick={() => chooseVendor(vendor, "restaurant")} className={`flex min-w-[240px] items-center gap-3 rounded-2xl border p-3 text-left transition ${selectedVendor === vendor.id ? "border-cyan-300 bg-cyan-50" : "border-slate-200 bg-white hover:border-slate-200"}`}>
                <Image src={vendor.image} alt="" width={54} height={54} className="h-[54px] w-[54px] rounded-xl object-cover" unoptimized />
                <span className="min-w-0 flex-1"><span className="block truncate text-sm font-semibold text-slate-950">{vendor.name}</span><span className="mt-1 block truncate text-[11px] text-slate-500">{vendor.cuisine}</span><span className="mt-1 flex items-center gap-2 text-[10px] text-slate-600"><span><Star size={10} className="mr-0.5 inline fill-amber-300 text-amber-800" />{vendor.rating}</span><span>{vendor.distance.toFixed(1)} km</span><span>{vendor.eta} min</span></span></span>
              </button>
            ))}
          </div>}

          <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
            <div><h3 className="text-lg font-semibold text-slate-950">{activeVendor?.name ?? "Select a vendor"}</h3><p className="mt-1 text-xs text-slate-500">{activeVendor?.cuisine} · {mode === "cafe" ? "Made fresh at the station" : `${activeVendor ? distanceKm(station.lat, station.lng, activeVendor.lat, activeVendor.lng).toFixed(1) : "—"} km from your bay`}</p></div>
            <div className="flex max-w-full gap-1.5 overflow-x-auto">
              {categories.map((item) => <button key={item} onClick={() => setCategory(item)} className={`whitespace-nowrap rounded-full px-3 py-1.5 text-[11px] font-semibold transition ${category === item ? "bg-white text-slate-950" : "bg-slate-100 text-slate-600 hover:text-slate-900"}`}>{item}</button>)}
            </div>
          </div>
          <div className="grid gap-4 sm:grid-cols-2 2xl:grid-cols-3">
            {visibleMenu.map((item) => <FoodCard key={item.id} item={item} vendor={activeVendor} quantity={quantities[item.id] ?? 0} onAdd={() => setQuantity(item, 1)} onRemove={() => setQuantity(item, -1)} />)}
            {!visibleMenu.length && <div className="col-span-full rounded-2xl border border-dashed border-slate-300 p-10 text-center text-sm text-slate-500">No items in this category right now.</div>}
          </div>

          <div className="mt-9">
            <div className="mb-4 flex items-end justify-between"><div><p className="text-xs font-semibold tracking-[.2em] text-slate-500">DELIVERY RADAR</p><h2 className="mt-1 text-xl font-semibold text-slate-950">Good food, nearby.</h2></div><Badge className="border-cyan-100 text-cyan-800"><MapPin size={12} className="mr-1" /> 5 km service radius</Badge></div>
            <Card className="overflow-hidden"><div className="h-[350px]"><StationMap vendors={vendors} spots={spots} activeSpot={selectedSpot} /></div></Card>
            <p className="mt-2 text-[11px] text-slate-600">Restaurant distance is calculated from station coordinates. Partners outside 5 km are excluded.</p>
          </div>
        </div>

        <aside className="xl:sticky xl:top-[100px]">
          <Card>
            <CardHeader className="flex-row items-center justify-between border-b border-slate-200">
              <div><CardTitle className="flex items-center gap-2"><ShoppingBag size={17} className="text-cyan-800" /> Your order</CardTitle><p className="mt-1 text-xs text-slate-500">{cartCount} {cartCount === 1 ? "item" : "items"} · {activeVendor?.name}</p></div>
              <Badge className="border-cyan-100 bg-cyan-50 text-cyan-800">{cartCount}</Badge>
            </CardHeader>
            <CardContent className="pt-4">
              {!cartItems.length ? <div className="rounded-xl border border-dashed border-slate-300 px-4 py-8 text-center"><span className="mx-auto mb-3 flex h-10 w-10 items-center justify-center rounded-xl bg-slate-50 text-slate-500"><ShoppingBag size={18} /></span><p className="text-sm font-medium text-slate-700">Your bag is taking a breather</p><p className="mt-1 text-xs text-slate-500">Add something delicious to get started.</p></div> : (
                <div className="space-y-4">
                  {cartItems.map((item) => <div key={item.id} className="flex items-start justify-between gap-3"><div className="flex min-w-0 gap-3"><Image src={item.image} alt="" width={44} height={44} className="h-11 w-11 rounded-lg object-cover" unoptimized /><span><span className="block truncate text-xs font-medium text-slate-700">{item.name}</span><span className="mt-1 block text-[11px] text-slate-500">{money(item.price)} · Qty {quantities[item.id]}</span></span></div><span className="text-xs font-medium text-slate-950">{money(item.price * quantities[item.id])}</span></div>)}
                </div>
              )}
              <label className="mt-5 block"><span className="mb-2 block text-xs font-medium text-slate-600">Special instructions</span><textarea rows={2} value={instructions} onChange={(event) => setInstructions(event.target.value)} placeholder="Gate code, allergies, or delivery notes..." className="w-full resize-none rounded-xl border border-slate-300 bg-white p-3 text-xs text-slate-950 outline-none placeholder:text-slate-600 focus:border-cyan-300/50" /></label>
              <div className="mt-5 space-y-2 border-t border-slate-200 pt-4 text-xs"><div className="flex justify-between text-slate-600"><span>Subtotal</span><span>{money(subtotal)}</span></div><div className="flex justify-between text-slate-600"><span>Bay delivery</span><span>{deliveryFee ? money(deliveryFee) : "On us"}</span></div><div className="flex justify-between pt-2 text-sm font-semibold text-slate-950"><span>Total</span><span>{money(subtotal + deliveryFee)}</span></div></div>
              <div className="mt-4 rounded-xl bg-slate-50 p-3 text-xs leading-5 text-slate-600"><span className="font-medium text-slate-700">{plate.trim() || "Vehicle needed"}</span> · {color}<br />Spot <span className="font-medium text-slate-700">{selectedSpot}</span> · {station.name}</div>
              {formError && <p role="alert" className="mt-3 rounded-lg bg-rose-50 px-3 py-2 text-xs text-rose-800">{formError}</p>}
              <Button className="mt-4 w-full" size="lg" disabled={!cartCount || placing} onClick={placeOrder}>{placing ? "Placing order…" : <>Confirm & place order <ArrowRight size={16} /></>}</Button>
              <p className="mt-3 flex items-center justify-center gap-1.5 text-[10px] text-slate-600"><BadgeCheck size={12} /> Your handoff code is private to this order.</p>
            </CardContent>
          </Card>
          <div className="mt-4 rounded-2xl border border-emerald-100 bg-emerald-50 p-4"><div className="flex gap-3"><Sparkles size={16} className="mt-0.5 shrink-0 text-emerald-800" /><p className="text-xs leading-5 text-emerald-950">Your charging session is the perfect time to try something new. We’ll bring it right to bay <strong className="text-emerald-800">{selectedSpot}</strong>.</p></div></div>
          <div className="mt-4 rounded-xl border border-slate-200 p-3 text-xs text-slate-500"><Truck size={13} className="mr-1.5 inline text-cyan-800" /> Need a test order? Use the demo dashboard with an EV registration.</div>
        </aside>
      </div>
      )}
    </main>
  );
}
