import type { Metadata } from "next";
import Link from "next/link";
import { ArrowRight, Building2, CalendarCheck, Car, CheckCircle2, MapPin, PlugZap, QrCode, Route, ShieldCheck } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Reveal } from "@/components/landing/reveal";

export const metadata: Metadata = { title: "How it works" };

const driverSteps = [
  [Car, "01", "Register & add your EV", "Create a driver account and save your electric car or bike connector type and battery size."],
  [MapPin, "02", "Explore or plan a route", "Search stations nearby, filter by speed and amenities, or map stops along your road trip."],
  [QrCode, "03", "Book, check in & charge", "Reserve a connector slot, show your QR check-in code at the location, plug in, and pay on site."],
] as const;

const partnerSteps = [
  [Building2, "01", "Verify your business", "Register as a charging partner and submit your business details for quick admin verification."],
  [PlugZap, "02", "List locations & chargers", "Add branches, sockets, kW speeds, pricing per kWh, and operating hours for admin approval."],
  [CalendarCheck, "03", "Manage bookings & revenue", "Confirm requests, check drivers in with QR codes, log delivered kWh, and monitor earnings."],
] as const;

export default function Page() {
  return (
    <div>
      <section className="relative overflow-hidden bg-navy-deep px-4 py-16 text-center text-white sm:py-20">
        <div aria-hidden className="hero-grid pointer-events-none absolute inset-0 opacity-45" />
        <div aria-hidden className="animate-aurora pointer-events-none absolute -top-28 left-1/2 h-72 w-[34rem] -translate-x-1/2 rounded-full bg-electric/18 blur-[100px]" />
        <div className="relative mx-auto max-w-2xl space-y-4">
          <span className="inline-flex items-center gap-1.5 rounded-full border border-electric/30 bg-electric/10 px-3 py-1 text-xs font-bold uppercase tracking-wider text-electric">
            <Route aria-hidden className="size-3.5" /> End-to-end flow
          </span>
          <h1 className="text-4xl font-extrabold tracking-[-0.03em] sm:text-5xl">
            How <span className="text-gradient">EV CONNECT</span> works
          </h1>
          <p className="text-sm leading-relaxed text-white/75 sm:text-base">
            A streamlined booking and hosting workflow built for both everyday EV drivers and commercial charging operators.
          </p>
        </div>
      </section>

      <div className="mx-auto max-w-6xl space-y-16 px-4 py-16 sm:px-6 lg:px-8">
        <section>
          <div className="mb-8 flex flex-wrap items-end justify-between gap-4">
            <div>
              <span className="text-xs font-bold uppercase tracking-wider text-primary">For Drivers</span>
              <h2 className="mt-1 text-2xl font-extrabold tracking-tight text-navy sm:text-3xl">Find, reserve &amp; drive in</h2>
            </div>
            <Button asChild><Link href="/map">Open map <ArrowRight aria-hidden className="size-4" /></Link></Button>
          </div>
          <div className="grid gap-5 md:grid-cols-3">
            {driverSteps.map(([Icon, num, title, text], i) => (
              <Reveal key={title} delay={i * 90}>
                <div className="ev-card-hover h-full rounded-[22px] border border-line bg-white p-6">
                  <div className="mb-5 flex items-center justify-between">
                    <span className="grid size-12 place-items-center rounded-2xl bg-primary-soft text-primary"><Icon aria-hidden className="size-5" /></span>
                    <span className="text-3xl font-black text-navy/10">{num}</span>
                  </div>
                  <h3 className="text-lg font-extrabold text-navy">{title}</h3>
                  <p className="mt-2 text-sm leading-relaxed text-muted">{text}</p>
                </div>
              </Reveal>
            ))}
          </div>
        </section>

        <section>
          <div className="mb-8 flex flex-wrap items-end justify-between gap-4">
            <div>
              <span className="text-xs font-bold uppercase tracking-wider text-primary">For Partners</span>
              <h2 className="mt-1 text-2xl font-extrabold tracking-tight text-navy sm:text-3xl">Host chargers with confidence</h2>
            </div>
            <Button asChild variant="secondary"><Link href="/register?type=partner">List your business</Link></Button>
          </div>
          <div className="grid gap-5 md:grid-cols-3">
            {partnerSteps.map(([Icon, num, title, text], i) => (
              <Reveal key={title} delay={i * 90}>
                <div className="ev-card-hover h-full rounded-[22px] border border-navy/10 bg-navy p-6 text-white">
                  <div className="mb-5 flex items-center justify-between">
                    <span className="grid size-12 place-items-center rounded-2xl bg-white/10 text-electric"><Icon aria-hidden className="size-5" /></span>
                    <span className="text-3xl font-black text-white/15">{num}</span>
                  </div>
                  <h3 className="text-lg font-extrabold">{title}</h3>
                  <p className="mt-2 text-sm leading-relaxed text-white/70">{text}</p>
                </div>
              </Reveal>
            ))}
          </div>
        </section>

        <Reveal>
          <div className="flex flex-wrap items-center justify-between gap-4 rounded-[24px] border border-primary/20 bg-primary-soft/60 p-6 sm:p-8">
            <div className="flex items-start gap-3">
              <ShieldCheck aria-hidden className="mt-0.5 size-6 shrink-0 text-primary" />
              <div>
                <h3 className="font-extrabold text-navy">Every listing is reviewed before going live</h3>
                <p className="mt-1 text-sm text-muted">Admin verification keeps connector specs, pricing, and location pins accurate for drivers.</p>
              </div>
            </div>
            <div className="flex items-center gap-2 text-xs font-bold text-primary">
              <CheckCircle2 aria-hidden className="size-4" /> Trust &amp; Safety Built In
            </div>
          </div>
        </Reveal>
      </div>
    </div>
  );
}
