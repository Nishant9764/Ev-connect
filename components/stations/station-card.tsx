import Link from "next/link";
import { Clock, Navigation, PlugZap, Star, Zap } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/card";
import { Status } from "@/components/common/page";
import { rupees } from "@/lib/format";
import type { Station } from "@/services/station.service";

export const directionsUrl = (lat: number, lng: number) => `https://www.google.com/maps/dir/?api=1&destination=${lat},${lng}`;

export function StationCard({ s, children }: { s: Station; children?: React.ReactNode }) {
  return (
    <article className="ev-card-hover group rounded-[20px] border border-line/90 bg-white p-4 shadow-[0_12px_28px_-22px_rgba(7,19,33,0.22)] sm:p-5">
      <div className="flex items-start justify-between gap-2">
        <div className="min-w-0">
          <h3 className="truncate font-extrabold tracking-tight text-navy">{s.name}</h3>
          <p className="mt-0.5 text-xs font-medium text-muted">
            {s.business} · {s.city}
            {s.distanceKm !== undefined && <span className="font-semibold text-primary"> · {s.distanceKm} km</span>}
          </p>
        </div>
        <Status value={s.availability} />
      </div>

      <div className="mt-3 flex flex-wrap items-center gap-2 rounded-xl bg-surface/80 px-3 py-2 text-sm">
        <span className="inline-flex items-center gap-1 font-bold text-navy">
          <Zap aria-hidden className="size-3.5 fill-primary text-primary" />
          {s.types.join(" / ")} · {s.maxKw} kW
        </span>
        <span className="ml-auto text-xs text-muted tabular-nums">
          from <strong className="text-sm font-extrabold text-primary">{rupees(s.minPrice)}</strong>/kWh
          {s.parkingFee > 0 && ` · park ${rupees(s.parkingFee)}`}
        </span>
      </div>

      <div className="mt-2.5 flex flex-wrap gap-1.5">
        {s.connectors.map((c) => (
          <span
            key={c}
            className="inline-flex items-center gap-1 rounded-full border border-line bg-white px-2.5 py-0.5 text-[11px] font-semibold text-ink/80"
          >
            <PlugZap aria-hidden className="size-3 text-primary" />
            {c}
          </span>
        ))}
        {s.isNew && <Badge tone="info">Newly verified</Badge>}
      </div>

      <p className="mt-2.5 flex flex-wrap items-center gap-x-3 gap-y-1 text-xs font-medium text-muted">
        <span className="inline-flex items-center gap-1 font-semibold text-ink/80">
          <Star aria-hidden className="size-3.5 fill-amber-400 text-amber-400" />
          {s.reviewCount ? `${s.rating} (${s.reviewCount})` : "No reviews"}
        </span>
        <span className="inline-flex items-center gap-1">
          <Clock aria-hidden className="size-3.5 text-muted" />
          {s.openHours}
        </span>
        <span className="font-semibold text-emerald-700 tabular-nums">{s.freeNow}/{s.totalConnectors} free now</span>
      </p>

      {s.amenities.length > 0 && (
        <p className="mt-1.5 text-[11px] font-medium capitalize text-muted/85">{s.amenities.join(" · ")}</p>
      )}

      <div className="mt-4 flex flex-wrap gap-2">
        <Button asChild className="min-h-10 text-xs sm:text-sm"><Link href={`/user/stations/${s.id}`}>View and book</Link></Button>
        <Button asChild variant="secondary" className="min-h-10 text-xs sm:text-sm">
          <a href={directionsUrl(s.lat, s.lng)} target="_blank" rel="noreferrer">
            <Navigation aria-hidden className="size-3.5" />Directions
          </a>
        </Button>
        {children}
      </div>
    </article>
  );
}
