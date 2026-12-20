"use client";

import { useEffect, useMemo, useState } from "react";
import {
  ArrowRight, BadgeCheck, Bell, Bike, Check, ChevronDown, Clock3, Coffee,
  CircleCheck, CookingPot, PackageCheck, Store, TrendingUp, X,
} from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { useStore } from "@/lib/store";
import { money, type Order, type OrderStatus } from "@/lib/data";

type OrderGroup = "incoming" | "active" | "delivery" | "completed";
const groupLabels: { id: OrderGroup; label: string; icon: typeof Bell }[] = [
  { id: "incoming", label: "Incoming", icon: Bell },
  { id: "active", label: "Accepted & preparing", icon: CookingPot },
  { id: "delivery", label: "Ready & delivery", icon: Bike },
  { id: "completed", label: "Completed", icon: CircleCheck },
];

function groupFor(status: OrderStatus): OrderGroup | null {
  if (status === "notified" || status === "placed") return "incoming";
  if (status === "accepted" || status === "preparing") return "active";
  if (status === "ready" || status === "out_for_delivery") return "delivery";
  if (status === "delivered") return "completed";
  return null;
}

function OrderCard({ order, onUpdate }: { order: Order; onUpdate: (status: OrderStatus, note?: string) => Promise<void> }) {
  const [otp, setOtp] = useState("");
  const [otpError, setOtpError] = useState("");
  const [busy, setBusy] = useState(false);
  const act = async (status: OrderStatus, note?: string) => {
    setBusy(true);
    setOtpError("");
    try { await onUpdate(status, note); }
    catch (error) { setOtpError(error instanceof Error ? error.message : "Could not update order."); }
    finally { setBusy(false); }
  };
  const isNew = order.status === "notified" || order.status === "placed";
  return (
    <Card className={isNew ? "border-cyan-200 bg-cyan-50" : ""}>
      <CardHeader className="flex-row items-start justify-between border-b border-slate-200">
        <div className="flex items-start gap-3">
          <span className={`flex h-10 w-10 items-center justify-center rounded-xl ${isNew ? "bg-cyan-50 text-cyan-800" : "bg-slate-100 text-slate-700"}`}>{isNew ? <Bell size={17} /> : <Coffee size={17} />}</span>
          <div><CardTitle className="flex flex-wrap items-center gap-2">#{order.orderCode}{isNew && <Badge className="border-cyan-200 bg-cyan-50 text-cyan-800">NEW</Badge>}</CardTitle><p className="mt-1 text-xs text-slate-500">{new Date(order.createdAt).toLocaleTimeString([], { hour: "numeric", minute: "2-digit" })} · {order.parkingSpot}</p></div>
        </div>
        <Badge className="capitalize text-slate-700">{order.status.replaceAll("_", " ")}</Badge>
      </CardHeader>
      <CardContent className="pt-4">
        <div className="space-y-2 border-b border-slate-200 pb-4">
          {order.items.map((item, index) => <div key={`${item.menuItemId}-${index}`} className="flex justify-between gap-3 text-sm"><span className="text-slate-700"><strong className="mr-2 text-cyan-800">{item.quantity}×</strong>{item.name}</span><span className="text-slate-600">{money(item.price * item.quantity)}</span></div>)}
        </div>
        <div className="grid gap-3 py-4 sm:grid-cols-2">
          <div className="rounded-xl bg-slate-50 p-3"><p className="mb-1 text-[10px] font-semibold tracking-[.15em] text-slate-500">DELIVER TO VEHICLE</p><p className="text-sm font-semibold text-slate-950">{order.vehiclePlate}</p><p className="mt-1 text-xs text-slate-600">{order.vehicleColor} · Spot {order.parkingSpot}</p><p className="mt-1 text-[11px] text-slate-500">{order.stationName}</p></div>
          <div className="rounded-xl bg-slate-50 p-3"><p className="mb-1 text-[10px] font-semibold tracking-[.15em] text-slate-500">ORDER TOTAL</p><p className="text-xl font-semibold text-slate-950">{money(order.total)}</p><p className="mt-1 text-xs text-slate-500">{order.items.reduce((sum, item) => sum + item.quantity, 0)} items · {order.source === "restaurant" ? "Delivery order" : "Station pickup"}</p></div>
        </div>
        {order.instructions && <div className="mb-4 rounded-lg border border-amber-100 bg-amber-50 px-3 py-2 text-xs text-amber-800"><span className="font-semibold text-amber-800">Customer note: </span>{order.instructions}</div>}
        {order.status === "out_for_delivery" && <div className="mb-4 flex flex-wrap items-end gap-2 rounded-xl border border-emerald-100 bg-emerald-50 p-3"><label className="min-w-[180px] flex-1"><span className="mb-1 block text-[10px] font-semibold tracking-[.14em] text-emerald-800">VERIFY CUSTOMER CODE</span><input value={otp} onChange={(event) => setOtp(event.target.value.replace(/\D/g, "").slice(0, 6))} inputMode="numeric" placeholder="6-digit handoff code" className="h-10 w-full rounded-lg border border-slate-300 bg-white px-3 font-mono text-sm tracking-[.15em] text-slate-950 outline-none focus:border-lime-200/50" /></label><Button size="sm" disabled={otp.length !== 6 || busy} onClick={() => otp === order.otp ? void act("delivered", "OTP verified") : setOtpError("That code doesn’t match this order.")}><Check size={14} /> Verify & complete</Button></div>}
        {otpError && <p role="alert" className="mb-3 text-xs text-rose-800">{otpError}</p>}
        <div className="flex flex-wrap gap-2">
          {isNew && <><Button disabled={busy} onClick={() => void act("accepted")}><Check size={14} /> Accept order</Button><Button disabled={busy} variant="danger" onClick={() => void act("rejected", "Vendor declined the order")}><X size={14} /> Reject</Button></>}
          {order.status === "accepted" && <Button disabled={busy} onClick={() => void act("preparing")}><CookingPot size={14} /> Start preparing</Button>}
          {order.status === "preparing" && <Button disabled={busy} onClick={() => void act("ready")}><PackageCheck size={14} /> Mark ready</Button>}
          {order.status === "ready" && <Button disabled={busy} onClick={() => void act("out_for_delivery")}><Bike size={14} /> Start delivery</Button>}
          {order.status === "delivered" && <span className="flex items-center gap-2 text-xs font-medium text-emerald-800"><BadgeCheck size={15} /> Delivered and verified</span>}
        </div>
      </CardContent>
    </Card>
  );
}

export default function VendorPage() {
  const { vendors, orders, updateOrder, ready, cloudMode, error } = useStore();
  const [vendorId, setVendorId] = useState("cafe-current");
  const [group, setGroup] = useState<OrderGroup>("incoming");
  const [actionError, setActionError] = useState("");
  const [today, setToday] = useState("");
  const vendor = vendors.find((item) => item.id === vendorId) ?? vendors[0];
  const vendorOrders = useMemo(() => orders.filter((order) => order.vendorId === vendorId), [orders, vendorId]);
  useEffect(() => {
    const timer = window.setTimeout(() => setToday(new Date().toDateString()), 0);
    return () => window.clearTimeout(timer);
  }, []);
  const todayOrders = vendorOrders.filter((order) => new Date(order.createdAt).toDateString() === today);
  const sales = todayOrders.filter((order) => !["rejected", "cancelled"].includes(order.status)).reduce((sum, order) => sum + order.total, 0);
  const incomingCount = vendorOrders.filter((order) => order.status === "notified" || order.status === "placed").length;
  const filteredOrders = vendorOrders.filter((order) => groupFor(order.status) === group).sort((a, b) => b.createdAt.localeCompare(a.createdAt));
  const handleUpdate = async (order: Order, status: OrderStatus, note?: string) => {
    setActionError("");
    try { await updateOrder(order.id, status, note); }
    catch (updateError) { setActionError(updateError instanceof Error ? updateError.message : "Could not update the order."); throw updateError; }
  };

  if (!ready) return <main className="mx-auto min-h-screen max-w-7xl px-5 py-12"><div className="h-72 animate-pulse rounded-3xl bg-slate-100" /></main>;
  return (
    <main className="mx-auto min-h-screen max-w-[1440px] px-5 pb-20 pt-9 sm:px-8">
      <div className="mb-8 flex flex-wrap items-end justify-between gap-4">
        <div><p className="text-xs font-semibold tracking-[.22em] text-cyan-700">VENDOR STUDIO</p><h1 className="mt-2 text-3xl font-semibold tracking-tight text-slate-950 sm:text-4xl">Good morning, {vendor?.name ?? "partner"}.</h1><p className="mt-2 text-sm text-slate-600">Your charging-lane service desk is ready for today.</p></div>
        <label className="relative block w-full sm:w-[290px]"><span className="mb-2 block text-[11px] font-semibold tracking-[.15em] text-slate-500">DEMO VENDOR ACCOUNT</span><select value={vendorId} onChange={(event) => setVendorId(event.target.value)} className="h-12 w-full appearance-none rounded-xl border border-slate-300 bg-white px-4 pr-10 text-sm font-medium text-slate-950 outline-none focus:border-cyan-300/50">{vendors.map((item) => <option key={item.id} value={item.id}>{item.name} · {item.kind === "cafe" ? "Station café" : "Restaurant"}</option>)}</select><ChevronDown size={16} className="pointer-events-none absolute right-4 top-[38px] text-slate-500" /></label>
      </div>
      {(error || actionError) && <div role="alert" className="mb-5 rounded-xl border border-rose-100 bg-rose-50 p-3 text-sm text-rose-800">{actionError || error}</div>}
      <div className="mb-7 grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
        {[
          { label: "New orders", value: incomingCount, icon: Bell, tone: "text-cyan-800 bg-cyan-50" },
          { label: "In progress", value: vendorOrders.filter((order) => ["accepted", "preparing", "ready", "out_for_delivery"].includes(order.status)).length, icon: Clock3, tone: "text-amber-800 bg-amber-50" },
          { label: "Completed today", value: todayOrders.filter((order) => order.status === "delivered").length, icon: PackageCheck, tone: "text-emerald-800 bg-emerald-50" },
          { label: "Today's sales", value: money(sales), icon: TrendingUp, tone: "text-emerald-800 bg-emerald-50" },
        ].map(({ label, value, icon: Icon, tone }) => <Card key={label} className="p-4"><div className="flex items-center justify-between"><span className="text-xs font-medium text-slate-500">{label}</span><span className={`flex h-9 w-9 items-center justify-center rounded-xl ${tone}`}><Icon size={16} /></span></div><p className="mt-4 text-2xl font-semibold tracking-tight text-slate-950">{value}</p></Card>)}
      </div>

      <Card className="overflow-hidden">
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-200 px-5 py-5 sm:px-6">
          <div><CardTitle className="flex items-center gap-2"><Store size={17} className="text-cyan-800" /> Order desk</CardTitle><p className="mt-1 text-xs text-slate-500">{vendorOrders.length} total orders assigned to {vendor?.name}</p></div>
          <Badge className={cloudMode ? "border-emerald-200 bg-emerald-50 text-emerald-800" : "border-amber-200 bg-amber-50 text-amber-800"}><span className={`mr-1.5 h-1.5 w-1.5 rounded-full ${cloudMode ? "bg-emerald-300" : "bg-amber-200"}`} /> {cloudMode ? "Live updates on" : "Demo data · synced across tabs"}</Badge>
        </div>
        <div className="flex gap-1 overflow-x-auto border-b border-slate-200 px-3 py-2 sm:px-5">
          {groupLabels.map(({ id, label, icon: Icon }) => {
            const count = vendorOrders.filter((order) => groupFor(order.status) === id).length;
            return <button key={id} onClick={() => setGroup(id)} className={`flex shrink-0 items-center gap-2 rounded-xl px-3 py-2.5 text-xs font-medium transition ${group === id ? "bg-emerald-50 text-slate-950" : "text-slate-500 hover:bg-slate-50 hover:text-slate-700"}`}><Icon size={14} />{label}{id === "incoming" && count > 0 && <span className="flex h-5 min-w-5 items-center justify-center rounded-full bg-cyan-300 px-1 text-[10px] font-bold text-slate-950">{count}</span>}</button>;
          })}
        </div>
        <div className="grid gap-4 bg-slate-50 p-4 sm:p-5 xl:grid-cols-2">
          {filteredOrders.map((order) => <OrderCard key={order.id} order={order} onUpdate={(status, note) => handleUpdate(order, status, note)} />)}
          {!filteredOrders.length && <div className="col-span-full rounded-2xl border border-dashed border-slate-300 py-16 text-center"><span className="mx-auto mb-3 flex h-11 w-11 items-center justify-center rounded-xl bg-slate-50 text-slate-500"><Bell size={18} /></span><p className="text-sm font-medium text-slate-700">No {groupLabels.find((item) => item.id === group)?.label.toLowerCase()} orders</p><p className="mt-1 text-xs text-slate-500">New orders for this vendor will show up here.</p></div>}
        </div>
      </Card>
      <div className="mt-4 flex items-center justify-between text-[11px] text-slate-600"><span><ArrowRight size={12} className="mr-1 inline" /> Orders appear only on the assigned vendor account.</span><span>Vendor demo selector</span></div>
    </main>
  );
}
