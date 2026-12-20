"use client";

import dynamic from "next/dynamic";
import Image from "next/image";
import { QRCodeSVG } from "qrcode.react";
import { useEffect, useMemo, useState, type FormEvent } from "react";
import {
  Activity,   ArrowUpRight, Ban, BatteryCharging, Check, ChevronDown, CircleDollarSign,
  ClipboardList, Coffee, Download, Map, MapPin, Pencil, Plus, Printer, Search, Settings2, Store, Utensils,
} from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { useStore } from "@/lib/store";
import { distanceKm, money, station, type MenuItem, type OrderStatus, type Vendor, type VendorKind } from "@/lib/data";
import { createId } from "@/lib/utils";
import { useBrowserOrigin } from "@/lib/use-browser-origin";
import { useRouter } from "next/navigation";

const StationMap = dynamic(() => import("@/components/StationMap"), {
  ssr: false,
  loading: () => <div className="h-full min-h-[400px] animate-pulse rounded-2xl bg-slate-100" />,
});

type AdminTab = "overview" | "orders" | "partners" | "parking" | "map";
const tabs: { id: AdminTab; label: string; icon: typeof Activity }[] = [
  { id: "overview", label: "Overview", icon: Activity },
  { id: "orders", label: "Orders", icon: ClipboardList },
  { id: "partners", label: "Partners", icon: Store },
  { id: "parking", label: "Parking & QR", icon: BatteryCharging },
  { id: "map", label: "Live map", icon: Map },
];
const activeStatuses: OrderStatus[] = ["placed", "notified", "accepted", "preparing", "ready", "out_for_delivery"];
const statusNames: Record<OrderStatus, string> = {
  placed: "Placed", notified: "Vendor notified", accepted: "Accepted", preparing: "Preparing",
  ready: "Ready", out_for_delivery: "Out for delivery", delivered: "Delivered", rejected: "Rejected", cancelled: "Cancelled",
};

function qrUrl(origin: string, spot: string) {
  return `${origin}/customer?station=${station.id}&spot=${spot}`;
}

function downloadQr(label: string) {
  const svg = document.getElementById(`qr-${label}`);
  if (!svg) return;
  const source = new XMLSerializer().serializeToString(svg);
  const blob = new Blob([source], { type: "image/svg+xml;charset=utf-8" });
  const url = URL.createObjectURL(blob);
  const anchor = document.createElement("a");
  anchor.href = url;
  anchor.download = `charge-dine-${label.toLowerCase()}-qr.svg`;
  anchor.click();
  URL.revokeObjectURL(url);
}

export default function AdminPage() {
  const {
    vendors, menu, spots, orders, ready, cloudMode, error,
    cancelOrder, toggleVendor, updateVendor, updateMenuItem, addVendor, addMenuItem, addSpot,
  } = useStore();
  const router = useRouter();
  const origin = useBrowserOrigin();
  const [tab, setTab] = useState<AdminTab>("overview");
  const [query, setQuery] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");
  const [selectedPartner, setSelectedPartner] = useState("");
  const [editing, setEditing] = useState(false);
  const [showAddMenu, setShowAddMenu] = useState(false);
  const [partnerError, setPartnerError] = useState("");
  const [spotError, setSpotError] = useState("");
  const [today, setToday] = useState("");

  const occupiedLabels = useMemo(() => new Set(orders.filter((order) => activeStatuses.includes(order.status)).map((order) => order.parkingSpot)), [orders]);
  const activeSpots = spots.map((spot) => ({ ...spot, occupied: occupiedLabels.has(spot.label) }));
  const activeOrders = orders.filter((order) => activeStatuses.includes(order.status));
  const completedOrders = orders.filter((order) => order.status === "delivered");
  useEffect(() => {
    const timer = window.setTimeout(() => setToday(new Date().toDateString()), 0);
    return () => window.clearTimeout(timer);
  }, []);
  const sales = orders.filter((order) => new Date(order.createdAt).toDateString() === today && !["cancelled", "rejected"].includes(order.status)).reduce((sum, order) => sum + order.total, 0);
  const filteredOrders = [...orders].sort((a, b) => b.createdAt.localeCompare(a.createdAt)).filter((order) => {
    const text = `${order.orderCode} ${order.vehiclePlate} ${order.vendorName} ${order.parkingSpot}`.toLowerCase();
    return text.includes(query.toLowerCase()) && (statusFilter === "all" || order.status === statusFilter);
  });
  const partner = vendors.find((vendor) => vendor.id === selectedPartner);
  const partnerMenu = menu.filter((item) => item.vendorId === partner?.id);

  const savePartner = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setPartnerError("");
    const formData = new FormData(event.currentTarget);
    const name = String(formData.get("name") ?? "").trim();
    const cuisine = String(formData.get("cuisine") ?? "").trim();
    const lat = Number(formData.get("lat"));
    const lng = Number(formData.get("lng"));
    const kind = String(formData.get("kind")) as VendorKind;
    const address = String(formData.get("address") ?? "").trim();
    if (!name || !cuisine || !address || !Number.isFinite(lat) || !Number.isFinite(lng) || lat < -90 || lat > 90 || lng < -180 || lng > 180) {
      setPartnerError("Enter a name, cuisine, address, and valid latitude/longitude coordinates.");
      return;
    }
    if (partner) {
      updateVendor(partner.id, { name, cuisine, lat, lng, address, kind });
    } else {
      const id = createId(`partner-${name.toLowerCase().replace(/[^a-z0-9]+/g, "-")}`);
      const vendor: Vendor = {
        id, name, kind, cuisine, lat, lng, address, rating: 4.7, eta: 28,
        image: "https://images.unsplash.com/photo-1559339352-11d035aa65de?auto=format&fit=crop&w=900&q=85",
        active: true,
      };
      addVendor(vendor);
      setSelectedPartner(id);
    }
    setEditing(false);
  };

  const addMenuEntry = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!partner) return;
    const formData = new FormData(event.currentTarget);
    const price = Number(formData.get("price"));
    const item: MenuItem = {
      id: createId("item"),
      vendorId: partner.id,
      name: String(formData.get("name") ?? "").trim(),
      description: String(formData.get("description") ?? "").trim(),
      category: String(formData.get("category") ?? "Mains").trim(),
      price,
      image: "https://images.unsplash.com/photo-1546069901-ba9599a7e63c?auto=format&fit=crop&w=900&q=85",
      prepMinutes: Number(formData.get("prepMinutes")) || 15,
      available: true,
    };
    if (!item.name || price <= 0) return setPartnerError("Menu items need a name and a price above zero.");
    addMenuItem(item);
    setShowAddMenu(false);
    event.currentTarget.reset();
  };

  const addParkingSpot = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setSpotError("");
    const formData = new FormData(event.currentTarget);
    const label = String(formData.get("label") ?? "").trim().toUpperCase();
    if (!label || spots.some((spot) => spot.label.toUpperCase() === label)) return setSpotError("Enter a unique parking spot label.");
    const index = spots.length;
    const angle = (index / 8) * Math.PI * 2;
    addSpot({
      id: `spot-${label.toLowerCase()}`,
      stationId: station.id,
      label,
      occupied: false,
      lat: station.lat + Math.sin(angle) * 0.00055,
      lng: station.lng + Math.cos(angle) * 0.00062,
    });
    event.currentTarget.reset();
  };

  const cancel = async (id: string) => {
    const reason = window.prompt("Add a reason for cancelling this order:");
    if (!reason?.trim()) return;
    try { await cancelOrder(id, reason.trim()); }
    catch (cancelError) { window.alert(cancelError instanceof Error ? cancelError.message : "Could not cancel this order."); }
  };

  if (!ready) return <main className="mx-auto min-h-screen max-w-7xl px-5 py-12"><div className="h-72 animate-pulse rounded-3xl bg-slate-100" /></main>;
  return (
    <main className="mx-auto min-h-screen max-w-[1440px] px-5 pb-20 pt-9 sm:px-8">
      <div className="mb-7 flex flex-wrap items-end justify-between gap-4">
        <div><p className="text-xs font-semibold tracking-[.22em] text-cyan-700">NETWORK CONTROL</p><h1 className="mt-2 text-3xl font-semibold tracking-tight text-slate-950 sm:text-4xl">Station command center.</h1><p className="mt-2 text-sm text-slate-600">{station.name} · {station.address}</p></div>
        <Badge className={cloudMode ? "border-emerald-200 bg-emerald-50 text-emerald-800" : "border-amber-200 bg-amber-50 text-amber-800"}><span className={`mr-1.5 h-1.5 w-1.5 rounded-full ${cloudMode ? "bg-emerald-300" : "bg-amber-200"}`} /> {cloudMode ? "REALTIME CONNECTED" : "DEMO MODE · LOCAL STORAGE"}</Badge>
      </div>
      {error && <div role="alert" className="mb-5 rounded-xl border border-rose-100 bg-rose-50 p-3 text-sm text-rose-800">Live data notice: {error}</div>}
      <div className="mb-6 flex gap-1 overflow-x-auto rounded-2xl border border-slate-200 bg-emerald-50 p-1.5">
        {tabs.map(({ id, label, icon: Icon }) => <button key={id} onClick={() => setTab(id)} className={`flex shrink-0 items-center gap-2 rounded-xl px-4 py-2.5 text-xs font-semibold transition ${tab === id ? "bg-emerald-700 text-white" : "text-emerald-950 hover:bg-slate-100 hover:text-emerald-950"}`}><Icon size={14} />{label}</button>)}
      </div>

      {tab === "overview" && <>
        <div className="mb-6 grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
          {[
            { label: "Total orders", value: orders.length, icon: ClipboardList, sub: `${orders.filter((item) => new Date(item.createdAt).toDateString() === today).length} today`, tone: "text-cyan-800 bg-cyan-50" },
            { label: "Active orders", value: activeOrders.length, icon: Activity, sub: "Across all partners", tone: "text-amber-800 bg-amber-50" },
            { label: "Completed orders", value: completedOrders.length, icon: Check, sub: "Successfully delivered", tone: "text-emerald-800 bg-emerald-50" },
            { label: "Sales today", value: money(sales), icon: CircleDollarSign, sub: "Gross order value", tone: "text-emerald-800 bg-emerald-50" },
            { label: "Restaurant partners", value: vendors.filter((item) => item.kind === "restaurant").length, icon: Utensils, sub: `${vendors.filter((item) => item.kind === "restaurant" && item.active).length} active`, tone: "text-cyan-800 bg-cyan-50" },
            { label: "Station cafés", value: vendors.filter((item) => item.kind === "cafe").length, icon: Coffee, sub: "On-site food service", tone: "text-orange-800 bg-orange-50" },
            { label: "Occupied bays", value: activeSpots.filter((item) => item.occupied).length, icon: BatteryCharging, sub: `${activeSpots.length} total spots`, tone: "text-amber-800 bg-amber-50" },
            { label: "Available bays", value: activeSpots.filter((item) => !item.occupied).length, icon: MapPin, sub: "Ready for arrivals", tone: "text-emerald-800 bg-emerald-50" },
          ].map(({ label, value, icon: Icon, sub, tone }) => <Card key={label} className="p-4"><div className="flex items-start justify-between"><div><p className="text-xs font-medium text-slate-500">{label}</p><p className="mt-3 text-2xl font-semibold tracking-tight text-slate-950">{value}</p><p className="mt-1 text-[11px] text-slate-600">{sub}</p></div><span className={`flex h-9 w-9 items-center justify-center rounded-xl ${tone}`}><Icon size={17} /></span></div></Card>)}
        </div>
        <div className="grid gap-5 xl:grid-cols-[1.4fr_.8fr]">
          <Card className="overflow-hidden">
            <CardHeader className="flex-row items-center justify-between"><div><CardTitle>Live station map</CardTitle><p className="mt-1 text-xs text-slate-500">Partner coverage and active charging bays</p></div><Button size="sm" variant="outline" onClick={() => setTab("map")}>Open map <ArrowUpRight size={14} /></Button></CardHeader>
            <CardContent><div className="h-[320px] overflow-hidden rounded-xl"><StationMap vendors={vendors} spots={activeSpots} /></div></CardContent>
          </Card>
          <Card>
            <CardHeader><CardTitle>Latest activity</CardTitle><p className="mt-1 text-xs text-slate-500">Most recent orders across the network</p></CardHeader>
            <CardContent className="space-y-3">
              {[...orders].sort((a, b) => b.createdAt.localeCompare(a.createdAt)).slice(0, 5).map((order) => <div key={order.id} className="flex items-center justify-between gap-3 border-b border-slate-200 pb-3 last:border-0"><span className="min-w-0"><span className="block truncate text-xs font-semibold text-slate-700">#{order.orderCode} · {order.vendorName}</span><span className="mt-1 block text-[10px] text-slate-500">{order.parkingSpot} · {order.vehiclePlate}</span></span><span className="shrink-0 text-right"><span className="block text-xs font-semibold text-slate-950">{money(order.total)}</span><span className="mt-1 block text-[10px] text-cyan-800">{statusNames[order.status]}</span></span></div>)}
              {!orders.length && <p className="py-8 text-center text-sm text-slate-500">No orders yet.</p>}
            </CardContent>
          </Card>
        </div>
      </>}

      {tab === "orders" && <Card>
        <CardHeader className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-200">
          <div><CardTitle>Order management</CardTitle><p className="mt-1 text-xs text-slate-500">Monitor order status and vehicle drop-off details.</p></div>
          <div className="flex w-full flex-wrap gap-2 sm:w-auto">
            <label className="relative min-w-[190px] flex-1 sm:flex-none"><Search size={14} className="absolute left-3 top-3 text-slate-500" /><input value={query} onChange={(event) => setQuery(event.target.value)} placeholder="Search order, vehicle, vendor..." className="h-10 w-full rounded-xl border border-slate-300 bg-white pl-9 pr-3 text-xs text-slate-950 outline-none focus:border-cyan-300/50" /></label>
            <span className="relative"><select value={statusFilter} onChange={(event) => setStatusFilter(event.target.value)} className="h-10 appearance-none rounded-xl border border-slate-300 bg-white px-3 pr-9 text-xs text-slate-950 outline-none focus:border-cyan-300/50"><option value="all">All statuses</option>{Object.entries(statusNames).map(([value, label]) => <option key={value} value={value}>{label}</option>)}</select><ChevronDown size={13} className="pointer-events-none absolute right-3 top-3.5 text-slate-500" /></span>
          </div>
        </CardHeader>
        <div className="overflow-x-auto">
          <table className="w-full min-w-[980px] text-left text-xs">
            <thead className="bg-slate-50 text-[10px] font-semibold tracking-[.13em] text-slate-500"><tr><th className="px-5 py-3">ORDER</th><th className="px-4 py-3">VENDOR</th><th className="px-4 py-3">VEHICLE & BAY</th><th className="px-4 py-3">ITEMS</th><th className="px-4 py-3">TOTAL</th><th className="px-4 py-3">STATUS</th><th className="px-4 py-3">ACTION</th></tr></thead>
            <tbody className="divide-y divide-slate-200">
              {filteredOrders.map((order) => <tr key={order.id} className="hover:bg-slate-50"><td className="px-5 py-4"><span className="font-semibold text-slate-950">#{order.orderCode}</span><span className="mt-1 block text-[10px] text-slate-500">{new Date(order.createdAt).toLocaleString()}</span></td><td className="px-4 py-4 text-slate-700">{order.vendorName}<span className="mt-1 block text-[10px] text-slate-500 capitalize">{order.source}</span></td><td className="px-4 py-4"><span className="text-slate-700">{order.vehiclePlate}</span><span className="mt-1 block text-[10px] text-slate-500">{order.vehicleColor} · {order.parkingSpot}</span></td><td className="max-w-[200px] px-4 py-4 text-slate-600">{order.items.map((item) => `${item.quantity}× ${item.name}`).join(", ")}</td><td className="px-4 py-4 font-semibold text-slate-950">{money(order.total)}</td><td className="px-4 py-4"><Badge className={order.status === "delivered" ? "border-emerald-100 bg-emerald-50 text-emerald-800" : order.status === "cancelled" || order.status === "rejected" ? "border-rose-100 bg-rose-50 text-rose-800" : "text-cyan-800"}>{statusNames[order.status]}</Badge></td><td className="px-4 py-4">{activeStatuses.includes(order.status) ? <Button size="sm" variant="danger" onClick={() => void cancel(order.id)}><Ban size={13} /> Cancel</Button> : <span className="text-[10px] text-slate-600">{order.cancelReason || "History"}</span>}</td></tr>)}
              {!filteredOrders.length && <tr><td colSpan={7} className="py-14 text-center text-slate-500">No matching orders.</td></tr>}
            </tbody>
          </table>
        </div>
      </Card>}

      {tab === "partners" && <div className="grid items-start gap-5 xl:grid-cols-[340px_1fr]">
        <Card>
          <CardHeader className="flex-row items-center justify-between"><div><CardTitle>Partner network</CardTitle><p className="mt-1 text-xs text-slate-500">{vendors.length} vendors · {vendors.filter((item) => item.active).length} active</p></div><Button size="icon" aria-label="Add partner" onClick={() => { setSelectedPartner(""); setEditing(true); }}><Plus size={17} /></Button></CardHeader>
          <CardContent className="space-y-2">
            {vendors.map((item) => {
              const performance = orders.filter((order) => order.vendorId === item.id);
              return <button key={item.id} onClick={() => { setSelectedPartner(item.id); setEditing(false); }} className={`flex w-full items-center gap-3 rounded-xl border p-3 text-left transition ${selectedPartner === item.id ? "border-cyan-200 bg-cyan-50" : "border-slate-200 bg-slate-50 hover:bg-slate-50"}`}>
                <Image src={item.image} alt="" width={42} height={42} className="h-[42px] w-[42px] rounded-lg object-cover" unoptimized />
                <span className="min-w-0 flex-1"><span className="block truncate text-xs font-semibold text-slate-950">{item.name}</span><span className="mt-1 block truncate text-[10px] text-slate-500">{item.kind === "cafe" ? "Station café" : item.cuisine} · {performance.length} orders</span></span>
                <span className={`h-2 w-2 rounded-full ${item.active ? "bg-emerald-300" : "bg-slate-100"}`} />
              </button>;
            })}
          </CardContent>
        </Card>
        {editing || partner ? <Card>
          <CardHeader className="flex-row items-center justify-between"><div><CardTitle>{editing ? (partner ? "Edit partner" : "Add a partner") : partner?.name}</CardTitle><p className="mt-1 text-xs text-slate-500">{editing ? "Update listing details and location." : `${partner?.address} · ${partner?.kind === "restaurant" ? `${distanceKm(station.lat, station.lng, partner.lat, partner.lng).toFixed(2)} km from station` : "On station"}`}</p></div>{partner && !editing && <Button size="sm" variant="outline" onClick={() => setEditing(true)}><Pencil size={13} /> Edit details</Button>}</CardHeader>
          {editing ? <CardContent>
            <form key={partner?.id ?? "new-partner"} onSubmit={savePartner} className="grid gap-4 sm:grid-cols-2">
              <label className="text-xs text-slate-600">Partner name<input name="name" defaultValue={partner?.name ?? ""} required className="mt-2 h-10 w-full rounded-xl border border-slate-300 bg-white px-3 text-sm text-slate-950 outline-none focus:border-cyan-300/50" /></label>
              <label className="text-xs text-slate-600">Type<select name="kind" defaultValue={partner?.kind ?? "restaurant"} className="mt-2 h-10 w-full rounded-xl border border-slate-300 bg-white px-3 text-sm text-slate-950 outline-none focus:border-cyan-300/50"><option value="restaurant">Restaurant</option><option value="cafe">Station café</option></select></label>
              <label className="text-xs text-slate-600">Cuisine / menu focus<input name="cuisine" defaultValue={partner?.cuisine ?? ""} required className="mt-2 h-10 w-full rounded-xl border border-slate-300 bg-white px-3 text-sm text-slate-950 outline-none focus:border-cyan-300/50" /></label>
              <label className="text-xs text-slate-600">Street address<input name="address" defaultValue={partner?.address ?? ""} required className="mt-2 h-10 w-full rounded-xl border border-slate-300 bg-white px-3 text-sm text-slate-950 outline-none focus:border-cyan-300/50" /></label>
              <label className="text-xs text-slate-600">Latitude<input name="lat" type="number" step="any" defaultValue={partner?.lat ?? station.lat} required className="mt-2 h-10 w-full rounded-xl border border-slate-300 bg-white px-3 text-sm text-slate-950 outline-none focus:border-cyan-300/50" /></label>
              <label className="text-xs text-slate-600">Longitude<input name="lng" type="number" step="any" defaultValue={partner?.lng ?? station.lng} required className="mt-2 h-10 w-full rounded-xl border border-slate-300 bg-white px-3 text-sm text-slate-950 outline-none focus:border-cyan-300/50" /></label>
              {partnerError && <p role="alert" className="sm:col-span-2 text-xs text-rose-800">{partnerError}</p>}
              <div className="flex gap-2 sm:col-span-2"><Button type="submit"><Check size={14} /> Save partner</Button><Button type="button" variant="outline" onClick={() => { setEditing(false); setPartnerError(""); }}>Cancel</Button></div>
            </form>
          </CardContent> : partner && <CardContent>
            <div className="mb-5 flex flex-wrap items-center justify-between gap-3 rounded-xl bg-slate-50 p-4">
              <div><p className="text-xs font-medium text-slate-700">Partner availability</p><p className="mt-1 text-[11px] text-slate-500">Inactive vendors are hidden from customer ordering.</p></div>
              <button onClick={() => toggleVendor(partner.id, !partner.active)} className={`rounded-full px-3 py-1.5 text-xs font-semibold ${partner.active ? "bg-emerald-50 text-emerald-800" : "bg-slate-200 text-slate-700"}`}>{partner.active ? "Active · click to pause" : "Paused · click to activate"}</button>
            </div>
            <div className="mb-5 grid gap-3 sm:grid-cols-3">
              {[{ label: "Orders received", value: orders.filter((order) => order.vendorId === partner.id).length }, { label: "Sales", value: money(orders.filter((order) => order.vendorId === partner.id && order.status === "delivered").reduce((sum, order) => sum + order.total, 0)) }, { label: "Menu items", value: partnerMenu.length }].map((stat) => <div key={stat.label} className="rounded-xl border border-slate-200 p-3"><p className="text-[10px] text-slate-500">{stat.label}</p><p className="mt-2 text-lg font-semibold text-slate-950">{stat.value}</p></div>)}
            </div>
            <div className="mb-3 flex items-center justify-between"><div><h3 className="text-sm font-semibold text-slate-950">Menu items</h3><p className="mt-1 text-[11px] text-slate-500">Control item availability for customer menus.</p></div><Button size="sm" variant="outline" onClick={() => setShowAddMenu((value) => !value)}><Plus size={13} /> Add item</Button></div>
            {showAddMenu && <form onSubmit={addMenuEntry} className="mb-4 grid gap-2 rounded-xl border border-cyan-100 bg-cyan-50 p-3 sm:grid-cols-2">
              <input name="name" placeholder="Item name" required className="h-10 rounded-lg border border-slate-300 bg-white px-3 text-xs text-slate-950 outline-none focus:border-cyan-300/50" />
              <input name="category" placeholder="Category" defaultValue="Mains" className="h-10 rounded-lg border border-slate-300 bg-white px-3 text-xs text-slate-950 outline-none focus:border-cyan-300/50" />
              <input name="description" placeholder="Short description" className="h-10 rounded-lg border border-slate-300 bg-white px-3 text-xs text-slate-950 outline-none focus:border-cyan-300/50" />
              <div className="flex gap-2"><input name="price" type="number" step="1" min="1" placeholder="Price (₹)" required className="h-10 min-w-0 flex-1 rounded-lg border border-slate-300 bg-white px-3 text-xs text-slate-950 outline-none focus:border-emerald-500/50" /><input name="prepMinutes" type="number" min="1" defaultValue="15" aria-label="Preparation time in minutes" className="h-10 w-24 rounded-lg border border-slate-300 bg-white px-3 text-xs text-slate-950 outline-none focus:border-emerald-500/50" /></div>
              <Button size="sm" className="sm:col-span-2"><Plus size={13} /> Save menu item</Button>
            </form>}
            <div className="divide-y divide-slate-200">
              {partnerMenu.map((item) => <div key={item.id} className="flex items-center gap-3 py-3"><Image src={item.image} alt="" width={40} height={40} className="h-10 w-10 rounded-lg object-cover" unoptimized /><span className="min-w-0 flex-1"><span className="block truncate text-xs font-medium text-slate-700">{item.name}</span><span className="mt-1 block text-[10px] text-slate-500">{item.category} · {money(item.price)} · {item.prepMinutes} min</span></span><button onClick={() => updateMenuItem(item.id, { available: !item.available })} className={`rounded-full px-2.5 py-1 text-[10px] font-semibold ${item.available ? "bg-emerald-50 text-emerald-800" : "bg-slate-200 text-slate-700"}`}>{item.available ? "Available" : "Sold out"}</button></div>)}
              {!partnerMenu.length && <p className="py-7 text-center text-xs text-slate-500">No menu items. Add one above.</p>}
            </div>
          </CardContent>}
        </Card> : <Card className="flex min-h-[350px] items-center justify-center p-8 text-center"><div><Store size={23} className="mx-auto text-slate-500" /><p className="mt-3 text-sm font-medium text-slate-700">Select a partner to manage their listing</p><p className="mt-1 text-xs text-slate-500">Or add a new restaurant or café.</p></div></Card>}
      </div>}

      {tab === "parking" && <div className="grid items-start gap-5 xl:grid-cols-[1fr_320px]">
        <Card>
          <CardHeader className="flex-row items-center justify-between"><div><CardTitle>Parking spot QR codes</CardTitle><p className="mt-1 text-xs text-slate-500">Each code opens the customer menu with this station and bay selected.</p></div><Button size="sm" variant="outline" onClick={() => window.print()}><Printer size={14} /> Print all</Button></CardHeader>
          <CardContent className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
            {activeSpots.map((spot) => <div key={spot.id} className="qr-print rounded-2xl border border-slate-200 bg-emerald-50 p-4 text-center">
              <div className="mx-auto flex w-fit rounded-xl bg-white p-2"><QRCodeSVG id={`qr-${spot.label}`} value={qrUrl(origin, spot.label)} size={118} level="M" includeMargin /></div>
              <div className="mt-3 flex items-center justify-center gap-2"><span className="text-lg font-semibold text-slate-950">{spot.label}</span><Badge className={spot.occupied ? "border-amber-100 bg-amber-50 text-amber-800" : "border-emerald-100 bg-emerald-50 text-emerald-800"}>{spot.occupied ? "Occupied" : "Available"}</Badge></div>
              <p className="mt-1 text-[10px] text-slate-500">{station.name}</p>
              <div className="no-print mt-3 flex justify-center gap-2"><Button size="sm" variant="outline" onClick={() => downloadQr(spot.label)}><Download size={12} /> Download</Button><Button size="sm" variant="ghost" onClick={() => router.push(`/customer?station=${station.id}&spot=${spot.label}`)}><ArrowUpRight size={13} /> Simulate scan</Button></div>
            </div>)}
          </CardContent>
        </Card>
        <div className="space-y-5">
          <Card><CardHeader><CardTitle className="flex items-center gap-2"><Settings2 size={16} className="text-cyan-800" /> Add parking spot</CardTitle><p className="text-xs text-slate-500">Create a new bay and printable QR code.</p></CardHeader><CardContent><form onSubmit={addParkingSpot} className="space-y-3"><label className="block text-xs text-slate-600">Spot label<input name="label" placeholder="e.g. B01" required className="mt-2 h-10 w-full rounded-xl border border-slate-300 bg-white px-3 text-sm uppercase text-slate-950 outline-none focus:border-cyan-300/50" /></label>{spotError && <p role="alert" className="text-xs text-rose-800">{spotError}</p>}<Button className="w-full"><Plus size={14} /> Add spot & QR</Button></form></CardContent></Card>
          <Card><CardHeader><CardTitle>Spot occupancy</CardTitle><p className="text-xs text-slate-500">Based on orders that are not yet completed.</p></CardHeader><CardContent className="space-y-2">{activeSpots.map((spot) => <div key={spot.id} className="flex items-center justify-between rounded-lg bg-slate-50 px-3 py-2"><span className="text-xs text-slate-700">{spot.label}</span><span className={`text-[10px] font-semibold ${spot.occupied ? "text-amber-800" : "text-emerald-800"}`}>{spot.occupied ? "In use" : "Available"}</span></div>)}</CardContent></Card>
        </div>
      </div>}

      {tab === "map" && <div className="grid gap-5 xl:grid-cols-[1fr_310px]">
        <Card className="overflow-hidden"><CardHeader className="flex-row items-center justify-between"><div><CardTitle>Live service area</CardTitle><p className="mt-1 text-xs text-slate-500">Actual coordinate distances · 5 km restaurant radius</p></div><Badge className="border-cyan-100 text-cyan-800"><MapPin size={11} className="mr-1" /> {station.name}</Badge></CardHeader><CardContent><div className="h-[540px] overflow-hidden rounded-xl"><StationMap vendors={vendors} spots={activeSpots} /></div></CardContent></Card>
        <Card><CardHeader><CardTitle>In-radius partners</CardTitle><p className="mt-1 text-xs text-slate-500">Restaurants beyond 5 km are omitted.</p></CardHeader><CardContent className="space-y-3">
          {vendors.filter((vendor) => vendor.kind === "restaurant" && vendor.active).map((vendor) => {
            const distance = distanceKm(station.lat, station.lng, vendor.lat, vendor.lng);
            if (distance > 5) return null;
            return <div key={vendor.id} className="flex items-center gap-3 rounded-xl border border-slate-200 p-3"><Image src={vendor.image} alt="" width={40} height={40} className="h-10 w-10 rounded-lg object-cover" unoptimized /><span className="min-w-0 flex-1"><span className="block truncate text-xs font-semibold text-slate-950">{vendor.name}</span><span className="mt-1 block text-[10px] text-slate-500">{vendor.cuisine}</span></span><span className="text-right text-[10px] text-cyan-800">{distance.toFixed(1)} km<span className="mt-1 block text-slate-500">{vendor.eta} min</span></span></div>;
          })}
          <div className="mt-3 rounded-xl border border-dashed border-slate-300 p-3 text-xs leading-5 text-slate-500"><MapPin size={13} className="mr-1 inline text-rose-700" /> Northstar Brasserie is seeded outside the radius as a distance-filtering example.</div>
        </CardContent></Card>
      </div>}
      <style jsx global>{`@media print { header, main > div:first-child, main > div:nth-child(2), .no-print { display: none !important; } .qr-print { break-inside: avoid; border: 1px solid #999 !important; color: #111 !important; } body { background: white !important; } }`}</style>
    </main>
  );
}
