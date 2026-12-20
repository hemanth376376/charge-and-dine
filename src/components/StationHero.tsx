"use client";

import dynamic from "next/dynamic";

const StationScene = dynamic(
  () => import("@/components/StationScene").then((module) => module.StationScene),
  { ssr: false, loading: () => <div className="h-full w-full animate-pulse rounded-3xl bg-slate-100" /> },
);

export function StationHero() {
  return <div aria-label="Interactive 3D view of the Voltway Riverfront charging station" className="h-full min-h-[600px] w-full"><StationScene /></div>;
}
