"use client";
import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Alert, Card } from "@/components/ui/card";
import { Input } from "@/components/ui/field";
import { StationCard } from "@/components/stations/station-card";
import { api } from "@/lib/api-client";
import type { Station } from "@/services/station.service";
import { Map } from "./map";

type Trip = { distanceKm: number; approximate: boolean; reachKm: number; line: [number, number][]; stations: (Station & { atKm: number; offRouteKm: number })[] };
const CENTER: [number, number] = [12.7, 77.2];

export function TripPlanner() {
  const [trip, setTrip] = useState<Trip>();
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  async function plan(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const d = new FormData(event.currentTarget);
    setBusy(true);
    setError("");
    const res = await api("/api/trip", "POST", {
      from: d.get("from"), to: d.get("to"), rangeKm: Number(d.get("rangeKm")), battery: Number(d.get("battery")), reserve: Number(d.get("reserve")),
    });
    setBusy(false);
    if (!res.ok) { setTrip(undefined); return setError(res.error!); }
    setTrip(res as unknown as Trip);
  }
  const short = trip && trip.reachKm < trip.distanceKm;
  const lastReachable = trip?.stations.filter((s) => s.atKm <= trip.reachKm).at(-1);

  return (
    <div className="space-y-4">
      <Card>
        <form onSubmit={plan} className="grid gap-4 sm:grid-cols-2 lg:grid-cols-5">
          <Input label="From" name="from" required defaultValue="Bengaluru" />
          <Input label="To" name="to" required defaultValue="Mysuru" />
          <Input label="Full-charge range (km)" name="rangeKm" type="number" required defaultValue={250} />
          <Input label="Battery now (%)" name="battery" type="number" required defaultValue={40} />
          <Input label="Keep at least (%)" name="reserve" type="number" required defaultValue={15} />
          <Button disabled={busy} className="sm:col-span-2 lg:col-span-5">{busy ? "Planning…" : "Plan my trip"}</Button>
        </form>
      </Card>
      {error && <Alert tone="danger">{error}</Alert>}
      {trip && (
        <>
          <Alert tone={short ? "warning" : "success"}>
            {trip.distanceKm} km{trip.approximate && " (straight-line estimate: the routing service is unreachable)"}. You can drive about {trip.reachKm} km before reaching your reserve.{" "}
            {!short ? "No charging stop needed on this estimate." : lastReachable ? `Charge by ${lastReachable.name}, around km ${lastReachable.atKm}.` : "No listed station is within reach. Charge before you leave."}
          </Alert>
          <p className="text-xs text-muted">A simple range estimate. It ignores traffic, terrain, speed and weather.</p>
        </>
      )}
      <div className="h-[50vh] overflow-hidden rounded-card border border-line">
        <Map center={CENTER} zoom={8} line={trip?.line}
          pins={(trip?.stations ?? []).map((s) => ({ id: s.id, lat: s.lat, lng: s.lng, title: s.name, kind: s.availability, symbol: "⚡" }))} />
      </div>
      {trip && (
        <div className="grid gap-3 md:grid-cols-2">
          {trip.stations.map((s) => <div key={s.id}><p className="mb-1 text-sm font-bold">At km {s.atKm} · {s.offRouteKm} km off route</p><StationCard s={s} /></div>)}
          {!trip.stations.length && <p className="text-sm text-muted">No listed stations within 5 km of this route.</p>}
        </div>
      )}
    </div>
  );
}
