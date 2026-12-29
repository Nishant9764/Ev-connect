import { MapPin } from "lucide-react";
import { Explorer } from "@/components/maps/explorer";

export const metadata = { title: "Charging map" };

export default function Page() {
  return (
    <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
      <div className="mb-5 flex flex-wrap items-end justify-between gap-3">
        <div>
          <span className="inline-flex items-center gap-1.5 rounded-full bg-primary-soft px-3 py-1 text-xs font-bold uppercase tracking-wider text-primary">
            <MapPin aria-hidden className="size-3.5" /> Interactive Explorer
          </span>
          <h1 className="mt-2 text-3xl font-extrabold tracking-[-0.03em] text-navy">Charging map</h1>
          <p className="mt-1 text-sm text-muted">Search any city, filter by plug type or kW speed, and view nearby station availability.</p>
        </div>
      </div>
      <Explorer />
    </div>
  );
}
