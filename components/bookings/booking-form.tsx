"use client";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { Zap } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Alert } from "@/components/ui/card";
import { Input, Select } from "@/components/ui/field";
import { api } from "@/lib/api-client";
import { istDay, istDate, rupees, TZ } from "@/lib/format";

type ChargerOption = { id: string; name: string; powerKw: number; price: number; connectors: string[] };
type VehicleOption = { id: string; name: string; batteryKwh?: number | null; connectors: string[] };

function nextSlot() {
  const t = new Date(Math.ceil((Date.now() + 5 * 60_000) / 1800_000) * 1800_000);
  return { date: istDay(t), time: new Intl.DateTimeFormat("en-GB", { timeZone: TZ, hour: "2-digit", minute: "2-digit" }).format(t) };
}

export function BookingForm({ chargers, vehicles, parkingFee }: { chargers: ChargerOption[]; vehicles: VehicleOption[]; parkingFee: number }) {
  const router = useRouter();
  const [first] = useState(nextSlot);
  const [v, setV] = useState({ chargerId: chargers[0].id, vehicleId: vehicles[0]?.id ?? "", date: first.date, time: first.time, duration: 60 });
  const [review, setReview] = useState(false);
  const [key, setKey] = useState("");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const charger = chargers.find((c) => c.id === v.chargerId)!;
  const vehicle = vehicles.find((x) => x.id === v.vehicleId);
  const fits = !vehicle || vehicle.connectors.some((c) => charger.connectors.includes(c));
  const kwh = Math.round(Math.min(charger.powerKw * (v.duration / 60) * 0.8, vehicle?.batteryKwh ?? Infinity) * 10) / 10;
  const set = (patch: Partial<typeof v>) => { setV({ ...v, ...patch }); setReview(false); setError(""); };

  async function submit(event: React.FormEvent) {
    event.preventDefault();
    // One key per reviewed request, so a double click or retry cannot book twice.
    if (!review) { setKey(`web-${Date.now()}-${Math.random().toString(36).slice(2, 12)}`); return setReview(true); }
    setBusy(true);
    const res = await api("/api/bookings", "POST", { ...v, idempotencyKey: key });
    if (!res.ok) { setBusy(false); setReview(false); return setError(res.error!); }
    toast.success("Booking requested.");
    router.push(res.redirect!);
  }

  return (
    <form onSubmit={submit} className="grid gap-4 sm:grid-cols-2">
      {error && <div className="sm:col-span-2"><Alert tone="danger">{error}</Alert></div>}
      <Select label="Charger" value={v.chargerId} onChange={(e) => set({ chargerId: e.target.value })}>
        {chargers.map((c) => <option key={c.id} value={c.id}>{c.name} · {c.powerKw} kW · {rupees(c.price)}/kWh</option>)}
      </Select>
      <Select label="Vehicle" value={v.vehicleId} onChange={(e) => set({ vehicleId: e.target.value })} error={fits ? undefined : "No matching connector on this charger"}>
        <option value="">Not specified</option>{vehicles.map((x) => <option key={x.id} value={x.id}>{x.name}</option>)}
      </Select>
      <Input label="Date" type="date" required min={istDay()} value={v.date} onChange={(e) => set({ date: e.target.value })} />
      <Input label="Start time (IST)" type="time" step={1800} required value={v.time} onChange={(e) => set({ time: e.target.value })} />
      <Select label="Duration" value={v.duration} onChange={(e) => set({ duration: Number(e.target.value) })}>
        {[30, 60, 90, 120, 180, 240].map((m) => <option key={m} value={m}>{m} minutes</option>)}
      </Select>
      <div className="self-end rounded-xl border border-primary/20 bg-primary-soft/60 p-3 text-sm tabular-nums">
        <span className="flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-primary">
          <Zap aria-hidden className="size-3.5 fill-primary" /> Estimate
        </span>
        <p className="mt-0.5 text-navy">
          ~{kwh} kWh · <strong className="text-base font-extrabold">{rupees(Math.round(kwh * charger.price + parkingFee))}</strong>
        </p>
        <p className="text-[11px] text-muted">Paid at the location</p>
      </div>
      {review && (
        <div className="sm:col-span-2"><Alert tone="info">
          Please check: {charger.name}, {new Intl.DateTimeFormat("en-IN", { timeZone: TZ, dateStyle: "medium", timeStyle: "short" }).format(istDate(v.date, v.time))}, {v.duration} minutes. The partner will confirm your request.
        </Alert></div>
      )}
      <div className="sm:col-span-2"><Button className="w-full sm:w-auto" disabled={busy || !fits}>{busy ? "Booking…" : review ? "Confirm booking" : "Review booking"}</Button></div>
    </form>
  );
}
