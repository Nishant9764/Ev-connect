import Link from "next/link";
import { CalendarCheck, MapPin, Route } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";

const features = [
  [MapPin, "Find chargers on a map", "Filter by connector, speed, price, amenities and what is free now."],
  [CalendarCheck, "Reserve a slot", "Book a connector, get a check-in code and pay at the location."],
  [Route, "Plan a road trip", "See listed chargers along your route and where you need to stop."],
] as const;

export default function Home() {
  return (
    <>
      <section className="bg-navy px-4 pb-20 pt-10 text-center text-white sm:pt-24">
        <h1 className="mx-auto max-w-3xl text-4xl font-extrabold tracking-tight sm:text-6xl">
          Charging at the places you <span className="text-electric">already stop</span>
        </h1>
        <p className="mx-auto mt-5 max-w-xl text-white/80">Hotels, cafes, malls and parking operators list their EV chargers. Drivers find them, book them and drive in.</p>
        <div className="mt-8 flex flex-wrap justify-center gap-3">
          <Button asChild><Link href="/map">Explore the map</Link></Button>
          <Button asChild variant="secondary"><Link href="/register?type=partner">List your business</Link></Button>
        </div>
      </section>
      <section className="mx-auto -mt-10 grid max-w-5xl gap-4 px-4 pb-12 md:grid-cols-3">
        {features.map(([Icon, title, text]) => (
          <Card key={title}><Icon aria-hidden className="size-8 text-primary" /><h2 className="mt-3 font-bold">{title}</h2><p className="mt-1 text-sm text-muted">{text}</p></Card>
        ))}
      </section>
      <section className="mx-auto max-w-5xl px-4 pb-12 text-center">
        <h2 className="text-2xl font-extrabold">For charging partners</h2>
        <p className="mx-auto mt-2 max-w-xl text-muted">Manage branches, chargers, prices and availability, confirm bookings, check customers in and track earnings from one dashboard.</p>
      </section>
    </>
  );
}
