"use client";
import L from "leaflet";
import "leaflet.markercluster";
import "leaflet/dist/leaflet.css";
import "leaflet.markercluster/dist/MarkerCluster.css";
import "leaflet.markercluster/dist/MarkerCluster.Default.css";
import { useEffect, useRef } from "react";

export type Pin = { id: string; lat: number; lng: number; title: string; kind: string; symbol: string };
export const PIN_COLOURS: Record<string, string> = {
  available: "#0a7d4b", limited: "#b7791f", occupied: "#b42318", offline: "#6b7280", closed: "#6b7280", me: "#175cd3",
};

const icon = (kind: string, symbol: string, selected: boolean) => L.divIcon({
  className: "", iconSize: [38, 38], iconAnchor: [19, 19],
  html: `<span style="display:grid;place-items:center;width:${selected ? 40 : 34}px;height:${selected ? 40 : 34}px;border-radius:50%;background:${PIN_COLOURS[kind]};color:#fff;font-weight:800;font-size:13px;border:3px solid ${selected ? "#2ee68a" : "#fff"};box-shadow:${selected ? "0 0 0 6px rgba(46,230,138,0.28),0 6px 18px rgba(7,19,33,0.45)" : "0 4px 12px rgba(7,19,33,0.32)"};transition:transform 0.2s">${symbol}</span>`,
});

export default function LeafletMap({ pins, center, zoom = 11, selected, line, fitKey, onSelect, onPick, onMove }: {
  pins: Pin[]; center: [number, number]; zoom?: number; selected?: string; line?: [number, number][]; fitKey?: string;
  onSelect?: (id: string) => void; onPick?: (lat: number, lng: number) => void; onMove?: (lat: number, lng: number) => void;
}) {
  const box = useRef<HTMLDivElement>(null);
  const map = useRef<L.Map | null>(null);
  const layer = useRef<L.MarkerClusterGroup | null>(null);
  const route = useRef<L.Polyline | null>(null);
  const handlers = useRef({ onSelect, onPick, onMove });
  useEffect(() => { handlers.current = { onSelect, onPick, onMove }; });

  useEffect(() => {
    const m = L.map(box.current!).setView(center, zoom);
    L.tileLayer("https://tile.openstreetmap.org/{z}/{x}/{y}.png", {
      maxZoom: 19, attribution: '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors',
    }).addTo(m);
    layer.current = L.markerClusterGroup({ maxClusterRadius: 45 }).addTo(m);
    m.on("click", (e) => handlers.current.onPick?.(e.latlng.lat, e.latlng.lng));
    m.on("dragend", () => handlers.current.onMove?.(m.getCenter().lat, m.getCenter().lng));
    map.current = m;
    return () => { m.remove(); map.current = null; };
    // The map is created once; later changes are applied by the effects below.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    layer.current!.clearLayers();
    for (const p of pins) {
      L.marker([p.lat, p.lng], { icon: icon(p.kind, p.symbol, p.id === selected), title: p.title, alt: p.title, keyboard: true })
        .on("click", () => handlers.current.onSelect?.(p.id))
        .addTo(layer.current!);
    }
  }, [pins, selected]);

  useEffect(() => { map.current!.setView(center, map.current!.getZoom()); }, [center]);

  useEffect(() => {
    route.current?.remove();
    if (!line?.length) return;
    route.current = L.polyline(line.map(([lng, lat]) => [lat, lng]), { color: "#0a7d4b", weight: 5, opacity: 0.9 }).addTo(map.current!);
    map.current!.fitBounds(route.current.getBounds(), { padding: [30, 30] });
  }, [line, fitKey]);

  return <div ref={box} className="isolate h-full w-full" />;
}
