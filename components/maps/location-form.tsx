"use client";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Alert } from "@/components/ui/card";
import { Checkbox, Input, Textarea } from "@/components/ui/field";
import { api, type ApiResult } from "@/lib/api-client";
import { AMENITIES } from "@/lib/constants";
import { Map } from "./map";

export type LocationValues = {
  name: string; address: string; city: string; lat: number; lng: number; description?: string;
  open24h: boolean; openTime: string; closeTime: string; parkingFee: number; amenities: string[];
};

export function LocationForm({ id, initial }: { id?: string; initial?: LocationValues }) {
  const router = useRouter();
  const [point, setPoint] = useState<[number, number]>([initial?.lat ?? 12.9716, initial?.lng ?? 77.5946]);
  const [center, setCenter] = useState<[number, number]>(point);
  const [picked, setPicked] = useState(!!initial);
  const [result, setResult] = useState<ApiResult>();
  const [busy, setBusy] = useState(false);
  const error = (f: string) => result?.fields?.[f];

  async function save(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!picked) return void toast.error("Click the map to mark where the chargers are.");
    const d = new FormData(event.currentTarget);
    const s = (k: string) => String(d.get(k) ?? "");
    setBusy(true);
    const res = await api(id ? `/api/partners/locations/${id}` : "/api/partners/locations", id ? "PATCH" : "POST", {
      name: s("name"), address: s("address"), city: s("city"), description: s("description"), lat: point[0], lng: point[1],
      open24h: d.has("open24h"), openTime: s("openTime"), closeTime: s("closeTime"), parkingFee: Number(s("parkingFee")),
      amenities: d.getAll("amenities"),
    });
    setBusy(false);
    setResult(res);
    if (!res.ok) return;
    toast.success(res.message);
    if (res.redirect) router.push(res.redirect);
    router.refresh();
  }

  async function find(form: HTMLFormElement) {
    const d = new FormData(form);
    const res = await fetch(`/api/geocode?q=${encodeURIComponent(`${d.get("address") || ""} ${d.get("city") || ""}`.trim())}`);
    const data = await res.json().catch(() => ({}));
    const place = data.places?.[0];
    if (!place) return void toast.error(data.error ?? "Not found. Try just the city, then click the map.");
    setCenter([place.lat, place.lng]);
    toast.info("Now click the exact spot on the map.");
  }

  return (
    <form onSubmit={save} method="post" className="grid gap-4 sm:grid-cols-2">
      {result && !result.ok && <div className="sm:col-span-2"><Alert tone="danger">{result.error}</Alert></div>}
      <Input label="Location name" name="name" required defaultValue={initial?.name} error={error("name")} />
      <Input label="City" name="city" required defaultValue={initial?.city} error={error("city")} />
      <div className="sm:col-span-2"><Input label="Address" name="address" required defaultValue={initial?.address} error={error("address")} /></div>
      <div className="space-y-2 sm:col-span-2">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <p className="text-sm font-semibold">Map position {picked ? `(${point[0].toFixed(5)}, ${point[1].toFixed(5)})` : "(click the map)"}</p>
          <Button type="button" variant="secondary" onClick={(e) => find(e.currentTarget.form!)}>Find address on map</Button>
        </div>
        <div className="h-72 overflow-hidden rounded-card border border-line">
          <Map center={center} zoom={13} pins={picked ? [{ id: "p", lat: point[0], lng: point[1], title: "Chargers here", kind: "available", symbol: "⚡" }] : []}
            onPick={(lat, lng) => { setPoint([lat, lng]); setPicked(true); }} />
        </div>
      </div>
      <Input label="Opens" name="openTime" type="time" defaultValue={initial?.openTime ?? "08:00"} error={error("openTime")} />
      <Input label="Closes" name="closeTime" type="time" defaultValue={initial?.closeTime ?? "22:00"} error={error("closeTime")} />
      <Checkbox label="Open 24 hours" name="open24h" defaultChecked={initial?.open24h} />
      <Input label="Parking fee (₹)" name="parkingFee" type="number" min={0} defaultValue={initial?.parkingFee ?? 0} error={error("parkingFee")} />
      <fieldset className="sm:col-span-2">
        <legend className="mb-2 text-sm font-semibold">Amenities</legend>
        <div className="flex flex-wrap gap-4 capitalize">{AMENITIES.map((a) => <Checkbox key={a} name="amenities" value={a} label={a} defaultChecked={initial?.amenities.includes(a)} />)}</div>
      </fieldset>
      <div className="sm:col-span-2"><Textarea label="Description" name="description" rows={3} defaultValue={initial?.description} /></div>
      <div className="sm:col-span-2"><Button disabled={busy}>{busy ? "Saving…" : "Save and send for review"}</Button></div>
    </form>
  );
}
