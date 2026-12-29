"use client";
import { LocateFixed, Search, SlidersHorizontal } from "lucide-react";
import { useCallback, useEffect, useMemo, useState } from "react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { EmptyState, Skeleton } from "@/components/ui/card";
import { StationCard } from "@/components/stations/station-card";
import { AMENITIES, CONNECTORS } from "@/lib/constants";
import { cn } from "@/lib/utils/cn";
import type { Station } from "@/services/station.service";
import { Map } from "./map";

const BENGALURU: [number, number] = [12.9716, 77.5946];
const SYMBOL = { available: "✓", limited: "!", occupied: "✕", offline: "–", closed: "–" };
const select = "min-h-10 cursor-pointer rounded-control border border-line bg-surface/60 px-2.5 text-xs font-semibold text-ink transition hover:border-primary/40 focus:border-primary focus:bg-white focus:outline-none focus:ring-4 focus:ring-primary/12 sm:text-sm";

export function Explorer() {
  const [center, setCenter] = useState<[number, number]>(BENGALURU);
  const [me, setMe] = useState<[number, number]>();
  const [radius, setRadius] = useState(25);
  const [query, setQuery] = useState("");
  const [term, setTerm] = useState("");
  const [stations, setStations] = useState<Station[]>();
  const [error, setError] = useState("");
  const [selected, setSelected] = useState<string>();
  const [view, setView] = useState<"map" | "list">("map");
  const [f, setF] = useState({ now: false, type: "", connector: "", power: 0, price: 0, rating: 0, amenity: "", open24: false, sort: "distance" });

  const load = useCallback(async (signal: AbortSignal) => {
    const params = new URLSearchParams({ lat: String(center[0]), lng: String(center[1]), radius: String(radius), ...(term && { q: term }) });
    try {
      const res = await fetch(`/api/stations/nearby?${params}`, { signal });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error);
      setStations(data.stations);
      setError("");
      if (term && data.stations[0]) setCenter((c) => (c[0] === data.stations[0].lat && c[1] === data.stations[0].lng ? c : [data.stations[0].lat, data.stations[0].lng]));
    } catch (e) {
      if (!signal.aborted) setError((e as Error).message || "Could not load stations.");
    }
  }, [center, radius, term]);

  useEffect(() => {
    const controller = new AbortController();
    const timer = setTimeout(() => load(controller.signal), 200);
    return () => { clearTimeout(timer); controller.abort(); };
  }, [load]);

  function locate() {
    if (!navigator.geolocation) return void toast.error("Location is not supported on this device.");
    navigator.geolocation.getCurrentPosition(
      (p) => { const here: [number, number] = [p.coords.latitude, p.coords.longitude]; setMe(here); setTerm(""); setQuery(""); setCenter(here); },
      () => toast.error("Location permission denied. Search for a city or area instead."));
  }

  async function search(event: React.FormEvent) {
    event.preventDefault();
    const q = query.trim();
    if (!q) return setTerm("");
    // Stations and businesses in our database first; otherwise treat it as a place.
    const own = await fetch(`/api/stations/nearby?lat=0&lng=0&q=${encodeURIComponent(q)}`).then((r) => r.json()).catch(() => null);
    if (own?.stations?.length) return setTerm(q);
    const res = await fetch(`/api/geocode?q=${encodeURIComponent(q)}`);
    const data = await res.json().catch(() => ({ error: "Search failed." }));
    if (!res.ok || !data.places.length) return void toast.error(data.error ?? "No matching place found.");
    setTerm("");
    setCenter([data.places[0].lat, data.places[0].lng]);
  }

  const shown = useMemo(() => (stations ?? []).filter((s) =>
    (!f.now || s.freeNow > 0) && (!f.type || s.types.includes(f.type)) && (!f.connector || s.connectors.includes(f.connector)) &&
    s.maxKw >= f.power && (!f.price || s.minPrice <= f.price) && s.rating >= f.rating &&
    (!f.amenity || s.amenities.includes(f.amenity)) && (!f.open24 || s.openHours === "Open 24 hours"),
  ).sort((a, b) => f.sort === "price" ? a.minPrice - b.minPrice : f.sort === "rating" ? b.rating - a.rating : (a.distanceKm ?? 0) - (b.distanceKm ?? 0)),
  [stations, f]);

  const pins = useMemo(() => [
    ...shown.map((s) => ({ id: s.id, lat: s.lat, lng: s.lng, title: `${s.name}: ${s.availability}`, kind: s.availability, symbol: SYMBOL[s.availability] })),
    ...(me ? [{ id: "me", lat: me[0], lng: me[1], title: "You are here", kind: "me", symbol: "●" }] : []),
  ], [shown, me]);
  const current = shown.find((s) => s.id === selected);
  const set = (patch: Partial<typeof f>) => setF((old) => ({ ...old, ...patch }));

  return (
    <div className="space-y-4">
      <div className="rounded-[22px] border border-line/90 bg-white p-3.5 shadow-[0_14px_34px_-24px_rgba(7,19,33,0.18)] sm:p-4">
        <form onSubmit={search} className="flex gap-2">
          <div className="relative min-w-0 flex-1">
            <Search aria-hidden className="pointer-events-none absolute left-3.5 top-1/2 size-4 -translate-y-1/2 text-muted" />
            <input
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              aria-label="Search city, area, business or station"
              placeholder="Search city, area, business or station…"
              className="min-h-11 w-full rounded-control border border-line bg-surface/50 pl-10 pr-3 text-sm transition focus:border-primary focus:bg-white focus:outline-none focus:ring-4 focus:ring-primary/12"
            />
          </div>
          <Button><Search aria-hidden className="size-4" /><span className="sr-only sm:not-sr-only">Search</span></Button>
          <Button type="button" variant="secondary" onClick={locate}><LocateFixed aria-hidden className="size-4" /><span className="sr-only sm:not-sr-only">Near me</span></Button>
        </form>

        <div className="mt-3 flex flex-wrap items-center gap-2 border-t border-line/70 pt-3">
          <span className="hidden items-center gap-1 pr-1 text-[11px] font-bold uppercase tracking-wider text-muted sm:inline-flex">
            <SlidersHorizontal aria-hidden className="size-3.5" /> Filters
          </span>
          <select aria-label="Radius" className={select} value={radius} onChange={(e) => setRadius(Number(e.target.value))}>{[2, 5, 10, 25, 50, 200].map((r) => <option key={r} value={r}>Within {r} km</option>)}</select>
          <select aria-label="Charger type" className={select} value={f.type} onChange={(e) => set({ type: e.target.value })}><option value="">AC or DC</option><option>AC</option><option>DC</option></select>
          <select aria-label="Connector" className={select} value={f.connector} onChange={(e) => set({ connector: e.target.value })}><option value="">Any connector</option>{CONNECTORS.map((c) => <option key={c}>{c}</option>)}</select>
          <select aria-label="Speed" className={select} value={f.power} onChange={(e) => set({ power: Number(e.target.value) })}><option value={0}>Any speed</option><option value={22}>22 kW+</option><option value={50}>50 kW+</option></select>
          <select aria-label="Price" className={select} value={f.price} onChange={(e) => set({ price: Number(e.target.value) })}><option value={0}>Any price</option><option value={15}>Up to ₹15</option><option value={20}>Up to ₹20</option><option value={25}>Up to ₹25</option></select>
          <select aria-label="Rating" className={select} value={f.rating} onChange={(e) => set({ rating: Number(e.target.value) })}><option value={0}>Any rating</option><option value={4}>4★ and up</option></select>
          <select aria-label="Amenity" className={cn(select, "capitalize")} value={f.amenity} onChange={(e) => set({ amenity: e.target.value })}><option value="">Any amenity</option>{AMENITIES.map((a) => <option key={a} value={a}>{a}</option>)}</select>
          <select aria-label="Sort" className={select} value={f.sort} onChange={(e) => set({ sort: e.target.value })}><option value="distance">Nearest</option><option value="price">Cheapest</option><option value="rating">Top rated</option></select>
          <label className="inline-flex min-h-10 cursor-pointer items-center gap-1.5 rounded-full border border-line bg-surface/60 px-3 text-xs font-semibold text-ink transition has-[:checked]:border-primary/40 has-[:checked]:bg-primary-soft has-[:checked]:text-primary">
            <input type="checkbox" className="accent-primary" checked={f.now} onChange={(e) => set({ now: e.target.checked })} />Free now
          </label>
          <label className="inline-flex min-h-10 cursor-pointer items-center gap-1.5 rounded-full border border-line bg-surface/60 px-3 text-xs font-semibold text-ink transition has-[:checked]:border-primary/40 has-[:checked]:bg-primary-soft has-[:checked]:text-primary">
            <input type="checkbox" className="accent-primary" checked={f.open24} onChange={(e) => set({ open24: e.target.checked })} />24 hours
          </label>
          <Button type="button" variant="secondary" className="ml-auto min-h-10 lg:hidden" onClick={() => setView(view === "map" ? "list" : "map")}>Show {view === "map" ? "list" : "map"}</Button>
        </div>
      </div>

      <p className="flex flex-wrap items-center gap-2 text-xs font-medium text-muted" aria-live="polite">
        <span className="inline-flex items-center gap-1.5 rounded-full bg-white px-2.5 py-1 font-bold text-navy ring-1 ring-line">
          {stations ? `${shown.length} station(s)` : "Loading…"}
        </span>
        <span>✓ available · ! limited · ✕ occupied · – offline or closed. Status is set by partners and bookings, not live charger data.</span>
      </p>

      {error && <p role="alert" className="rounded-control bg-red-50 px-4 py-2.5 text-sm font-medium text-danger ring-1 ring-inset ring-red-600/20">{error}</p>}

      <div className="grid gap-4 lg:grid-cols-[1fr_390px]">
        <div className={cn("relative h-[62vh] overflow-hidden rounded-[24px] border border-line shadow-[0_18px_44px_-26px_rgba(7,19,33,0.28)]", view === "list" && "hidden lg:block")}>
          <Map pins={pins} center={center} selected={selected} onSelect={(id) => id !== "me" && setSelected(id)} onMove={(lat, lng) => { setTerm(""); setCenter([lat, lng]); }} />
          {current && (
            <div className="absolute inset-x-3 bottom-3 z-[1000] max-h-[82%] overflow-auto lg:left-auto lg:w-[340px]">
              <StationCard s={current}><Button variant="ghost" className="min-h-10 text-muted hover:bg-surface hover:text-navy" onClick={() => setSelected(undefined)}>Close</Button></StationCard>
            </div>
          )}
        </div>
        <div className={cn("space-y-3 pr-1 lg:h-[62vh] lg:overflow-auto", view === "map" && "hidden lg:block")}>
          {!stations ? <><Skeleton className="h-44 rounded-[20px]" /><Skeleton className="h-44 rounded-[20px]" /></>
            : shown.length ? shown.map((s) => <StationCard key={s.id} s={s}><Button variant="ghost" className="min-h-10 text-primary hover:bg-primary-soft/70" onClick={() => { setSelected(s.id); setCenter([s.lat, s.lng]); setView("map"); }}>Show on map</Button></StationCard>)
            : <EmptyState title="No stations here">Widen the radius, clear filters or search another city.</EmptyState>}
        </div>
      </div>
    </div>
  );
}
