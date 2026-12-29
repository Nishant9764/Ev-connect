import Link from "next/link";
import { Navigation, Star } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/card";
import { Status } from "@/components/common/page";
import { rupees } from "@/lib/format";
import type { Station } from "@/services/station.service";

export const directionsUrl = (lat: number, lng: number) => `https://www.google.com/maps/dir/?api=1&destination=${lat},${lng}`;

export function StationCard({ s, children }: { s: Station; children?: React.ReactNode }) {
  return (
    <article className="rounded-card border border-line bg-white p-4 shadow-sm">
      <div className="flex items-start justify-between gap-2">
        <div>
          <h3 className="font-bold">{s.name}</h3>
          <p className="text-xs text-muted">{s.business} · {s.city}{s.distanceKm !== undefined && ` · ${s.distanceKm} km`}</p>
        </div>
        <Status value={s.availability} />
      </div>
      <p className="mt-2 text-sm">
        <strong>{s.types.join(" / ")}</strong> up to {s.maxKw} kW · from <strong>{rupees(s.minPrice)}</strong>/kWh
        {s.parkingFee > 0 && ` · parking ${rupees(s.parkingFee)}`}
      </p>
      <p className="mt-1 text-xs text-muted">{s.connectors.join(", ")}</p>
      <p className="mt-1 flex flex-wrap items-center gap-2 text-xs text-muted">
        <span className="inline-flex items-center gap-1"><Star aria-hidden className="size-3.5 fill-amber-400 text-amber-400" />{s.reviewCount ? `${s.rating} (${s.reviewCount})` : "No reviews"}</span>
        <span>{s.openHours}</span><span>{s.freeNow}/{s.totalConnectors} free now</span>{s.isNew && <Badge tone="info">Newly verified</Badge>}
      </p>
      {s.amenities.length > 0 && <p className="mt-1 text-xs capitalize text-muted">{s.amenities.join(" · ")}</p>}
      <div className="mt-3 flex flex-wrap gap-2">
        <Button asChild><Link href={`/user/stations/${s.id}`}>View and book</Link></Button>
        <Button asChild variant="secondary"><a href={directionsUrl(s.lat, s.lng)} target="_blank" rel="noreferrer"><Navigation aria-hidden className="size-4" />Directions</a></Button>
        {children}
      </div>
    </article>
  );
}
