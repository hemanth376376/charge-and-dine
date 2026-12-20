"use client";

import Link from "next/link";
import { ArrowRight, Download } from "lucide-react";
import { QRCodeCanvas } from "qrcode.react";
import { Button } from "@/components/ui/button";
import { useStore } from "@/lib/store";
import { station, type OrderStatus } from "@/lib/data";
import { useBrowserOrigin } from "@/lib/use-browser-origin";

const activeStatuses: OrderStatus[] = ["placed", "notified", "accepted", "preparing", "ready", "out_for_delivery"];

function downloadQr(id: string, label: string) {
  const canvas = document.getElementById(`bay-qr-${id}`);
  if (!(canvas instanceof HTMLCanvasElement)) return;
  const link = document.createElement("a");
  link.href = canvas.toDataURL("image/png");
  link.download = `charge-dine-${label.toLowerCase()}-qr.png`;
  link.click();
}

export function ParkingQrGrid() {
  const { spots, orders } = useStore();
  const origin = useBrowserOrigin();
  const occupiedLabels = new Set(
    orders.filter((order) => activeStatuses.includes(order.status)).map((order) => order.parkingSpot),
  );

  if (!spots.length) {
    return <p className="rounded-2xl border border-slate-200 bg-white p-6 text-sm text-slate-600">No parking bays are configured for this station yet.</p>;
  }

  return (
    <>
      <p className="mb-5 text-xs font-medium text-slate-600">
        {occupiedLabels.size} of {spots.length} bays have active orders · every code opens its own customer welcome.
      </p>
      <div className="grid gap-4 min-[520px]:grid-cols-2 xl:grid-cols-4">
        {spots.map((spot) => {
          const path = `/customer?station=${encodeURIComponent(spot.stationId)}&spot=${encodeURIComponent(spot.label)}`;
          const occupied = occupiedLabels.has(spot.label);
          return (
            <article key={spot.id} className="rounded-3xl border border-slate-200 bg-white p-4 shadow-[0_8px_24px_rgba(27,65,57,.06)]">
              <div className="flex items-start justify-between gap-3">
                <div>
                  <h3 className="text-lg font-semibold tracking-tight text-slate-950">{spot.label}</h3>
                  <p className="mt-1 text-xs text-slate-600">{station.name}</p>
                </div>
                <span className={`rounded-full px-2.5 py-1 text-[10px] font-semibold ${occupied ? "bg-amber-50 text-amber-900" : "bg-emerald-50 text-emerald-900"}`}>
                  {occupied ? "In use" : "Available"}
                </span>
              </div>
              <div className="mx-auto my-4 flex w-fit rounded-2xl border border-slate-200 bg-white p-2">
                <QRCodeCanvas
                  id={`bay-qr-${spot.id}`}
                  value={`${origin}${path}`}
                  size={152}
                  level="M"
                  includeMargin
                  aria-label={`QR code for ${station.name}, bay ${spot.label}. Scanning opens customer ordering with this bay selected.`}
                />
              </div>
              <p className="mb-3 text-center text-xs text-slate-600">Scan for a welcome with {spot.label} selected.</p>
              <div className="flex items-center gap-2">
                <Button asChild size="sm" variant="outline" className="min-w-0 flex-1">
                  <Link href={path}>Simulate scan <ArrowRight size={14} /></Link>
                </Button>
                <button
                  type="button"
                  onClick={() => downloadQr(spot.id, spot.label)}
                  aria-label={`Download ${spot.label} QR code as PNG`}
                  className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl border border-slate-200 text-emerald-900 transition hover:bg-emerald-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-700"
                >
                  <Download size={15} />
                </button>
              </div>
            </article>
          );
        })}
      </div>
    </>
  );
}
