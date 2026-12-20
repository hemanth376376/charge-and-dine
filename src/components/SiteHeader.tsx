"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { BatteryCharging, ChevronDown, LayoutDashboard, MapPin, UtensilsCrossed } from "lucide-react";
import { useStore } from "@/lib/store";
import { cn } from "@/lib/utils";

export function SiteHeader() {
  const pathname = usePathname();
  const { cloudMode } = useStore();
  return (
    <header className="sticky top-0 z-[1000] border-b border-slate-200 bg-white/95 backdrop-blur-xl">
      <div className="mx-auto flex h-[68px] max-w-[1440px] items-center justify-between gap-3 px-5 sm:px-8">
        <Link href="/" className="group flex items-center gap-3" aria-label="Charge & Dine home">
          <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-emerald-700 text-white">
            <BatteryCharging size={22} strokeWidth={2.5} />
          </span>
          <span>
            <span className="block text-[15px] font-bold tracking-tight text-slate-950">charge<span className="text-emerald-700">&</span>dine</span>
            <span className="block text-[10px] font-medium tracking-[.16em] text-slate-600">PIT STOP, REIMAGINED</span>
          </span>
        </Link>
        <div className="flex items-center gap-2 sm:gap-3">
          <Link href="/customer" className={cn("inline-flex h-10 items-center gap-2 rounded-xl px-3 text-sm font-semibold transition sm:px-4", pathname === "/customer" ? "bg-emerald-50 text-emerald-900" : "text-emerald-950 hover:bg-emerald-50 hover:text-emerald-950")}>
            <UtensilsCrossed size={15} /> <span className="hidden sm:inline">Order food</span><span className="sm:hidden">Order</span>
          </Link>
          <details className="group relative">
            <summary className="flex h-10 cursor-pointer list-none items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3 text-xs font-semibold text-slate-900 transition hover:border-emerald-300 hover:bg-emerald-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-600 sm:gap-2 sm:px-4 sm:text-sm">
              Team access <ChevronDown size={14} className="transition group-open:rotate-180" />
            </summary>
            <div className="absolute right-0 top-[calc(100%+8px)] z-20 w-52 rounded-2xl border border-slate-200 bg-white p-2 shadow-[0_16px_40px_rgba(15,23,42,.14)]">
              <Link href="/vendor" className="flex items-center gap-3 rounded-xl px-3 py-3 text-sm font-medium text-slate-700 hover:bg-emerald-50 hover:text-emerald-900"><LayoutDashboard size={16} /> Vendor dashboard</Link>
              <Link href="/admin" className="flex items-center gap-3 rounded-xl px-3 py-3 text-sm font-medium text-slate-700 hover:bg-emerald-50 hover:text-emerald-900"><MapPin size={16} /> Admin dashboard</Link>
            </div>
          </details>
          <span className={cn(
            "hidden items-center gap-2 rounded-full border px-3 py-1.5 text-[11px] font-semibold sm:flex",
            cloudMode ? "border-emerald-200 bg-emerald-50 text-emerald-800" : "border-amber-200 bg-amber-50 text-amber-800",
          )}>
            <span className={cn("h-1.5 w-1.5 rounded-full", cloudMode ? "bg-emerald-600" : "bg-amber-600")} />
            {cloudMode ? "LIVE DATA" : "DEMO MODE"}
          </span>
        </div>
      </div>
    </header>
  );
}
