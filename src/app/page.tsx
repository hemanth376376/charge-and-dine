import Link from "next/link";
import { ArrowDown, BatteryCharging, QrCode } from "lucide-react";
import { StationHero } from "@/components/StationHero";
import { ParkingQrGrid } from "@/components/ParkingQrGrid";
import { Button } from "@/components/ui/button";
import { station } from "@/lib/data";

export default function Home() {
  const firstBayPath = `/customer?station=${station.id}&spot=A01`;
  return (
    <main id="top" className="min-h-screen overflow-hidden">
      <span aria-hidden="true" hidden dangerouslySetInnerHTML={{ __html: "<!-- THESIS: A parking-bay QR turns an EV charging stop into a food order tied to the correct vehicle bay. OWN-WORLD: Bright warm-white surfaces, pale mint, evergreen actions, and sky-blue charging cues. STORY: See the station, scan a bay code, arrive at a welcome with that bay selected, then choose café or restaurant food. FIRST VIEWPORT: A broad 3D station scene fills the hero; a light welcome panel and simulate-scan action sit at its lower left. FORM: Persuade landing page with scannable codes for all eight bays immediately below. -->" }} />
      <section className="relative isolate min-h-[680px] overflow-hidden border-b border-emerald-100 bg-[#edf6f1] sm:min-h-[720px]">
        <div className="absolute inset-0"><StationHero /></div>
        <div className="absolute right-4 top-4 z-10 rounded-full border border-slate-200 bg-white/95 px-4 py-2 text-xs font-semibold text-emerald-950 shadow-[0_8px_24px_rgba(27,65,57,.08)] sm:right-8 sm:top-8">
          {station.name} · 8 QR-coded bays
        </div>
        <div className="relative z-10 mx-auto flex min-h-[680px] max-w-[1600px] items-end px-4 pb-6 sm:min-h-[720px] sm:px-8 sm:pb-10">
          <div className="w-full max-w-[620px] rounded-[28px] border border-emerald-100 bg-white p-5 shadow-[0_16px_44px_rgba(27,65,57,.14)] sm:p-7">
            <div className="mb-3 inline-flex items-center gap-2 rounded-full bg-emerald-50 px-3 py-1.5 text-xs font-semibold text-emerald-900">
              <BatteryCharging size={15} /> {station.name}
            </div>
            <h1 className="max-w-[540px] text-3xl font-semibold leading-[1.08] tracking-[-.04em] text-slate-950 sm:text-5xl">
              Dine while your EV charges.
            </h1>
            <p className="mt-3 max-w-[520px] text-sm leading-6 text-slate-700 sm:text-base">
              Scan the QR at your parking bay. We’ll welcome you with that spot already selected, then you can choose from the station café or a nearby restaurant.
            </p>
            <div className="mt-5 flex flex-wrap items-center gap-3">
              <Button asChild size="lg">
                <Link href={firstBayPath}><QrCode size={17} /> Simulate QR scan · A01</Link>
              </Button>
              <a href="#parking-qr" className="inline-flex h-11 items-center gap-2 rounded-xl px-3 text-sm font-semibold text-emerald-950 transition hover:bg-emerald-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-700">
                All bay QR codes <ArrowDown size={15} />
              </a>
            </div>
            <p className="mt-4 text-xs text-slate-600">Vendor and admin tools are under <strong className="font-semibold text-slate-900">Team access</strong>.</p>
          </div>
        </div>
      </section>

      <section id="parking-qr" className="mx-auto max-w-[1440px] scroll-mt-24 px-5 py-12 sm:px-8 lg:py-16">
        <div className="mb-7 flex flex-wrap items-end justify-between gap-4">
          <div className="max-w-2xl">
            <h2 className="text-2xl font-semibold tracking-tight text-slate-950 sm:text-3xl">Scan your parking bay.</h2>
            <p className="mt-2 text-sm leading-6 text-slate-600">Each code opens the customer welcome with its own station and spot already selected. Try a simulated scan or download a PNG for the bay.</p>
          </div>
          <Link href="/customer" className="inline-flex items-center gap-2 text-sm font-semibold text-emerald-900 hover:text-emerald-950">Open customer ordering <QrCode size={15} /></Link>
        </div>
        <ParkingQrGrid />
      </section>

      <section id="how-it-works" className="border-y border-emerald-100 bg-[#edf7f3]">
        <div className="mx-auto grid max-w-[1440px] gap-8 px-5 py-12 sm:px-8 md:grid-cols-[.7fr_1fr] md:items-center lg:py-16">
          <div><h2 className="text-3xl font-semibold tracking-tight text-slate-950">A welcome, then your choice.</h2><p className="mt-3 max-w-md text-sm leading-6 text-slate-700">Your QR identifies the station and bay first. From there, order from the café or browse nearby restaurants.</p></div>
          <div className="grid gap-3 sm:grid-cols-3">
            {["Your bay is preselected", "Choose café or restaurant", "Track delivery to your vehicle"].map((item, index) => (
              <div key={item} className="flex gap-3 border-t border-emerald-200 py-4">
                <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-emerald-700 text-xs font-bold text-white">{index + 1}</span>
                <span className="pt-1 text-sm font-medium text-emerald-950">{item}</span>
              </div>
            ))}
          </div>
        </div>
      </section>
      <footer className="mx-auto flex max-w-[1440px] flex-wrap items-center justify-between gap-3 px-5 py-7 text-xs text-slate-600 sm:px-8">
        <span>© 2026 Charge & Dine · A cleaner way to refuel.</span>
        <Button asChild variant="ghost" size="sm"><a href="#top">Back to the station <BatteryCharging size={14} /></a></Button>
      </footer>
    </main>
  );
}
