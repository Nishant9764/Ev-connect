import type { Metadata } from "next";
import Link from "next/link";
import { ArrowRight, Leaf, ShieldCheck, Sparkles, Zap } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Reveal } from "@/components/landing/reveal";

export const metadata: Metadata = { title: "About" };

export default function Page() {
  return (
    <div>
      <section className="relative overflow-hidden bg-navy-deep px-4 py-16 text-center text-white sm:py-20">
        <div aria-hidden className="hero-grid pointer-events-none absolute inset-0 opacity-45" />
        <div aria-hidden className="animate-aurora pointer-events-none absolute -top-24 left-1/3 h-72 w-72 rounded-full bg-cyan-glow/18 blur-[100px]" />
        <div className="relative mx-auto max-w-2xl space-y-4">
          <span className="inline-flex items-center gap-1.5 rounded-full border border-electric/30 bg-electric/10 px-3 py-1 text-xs font-bold uppercase tracking-wider text-electric">
            <Sparkles aria-hidden className="size-3.5" /> Our Mission
          </span>
          <h1 className="text-4xl font-extrabold tracking-[-0.03em] sm:text-5xl">
            Making every stop a <span className="text-gradient">charging stop</span>
          </h1>
          <p className="text-sm leading-relaxed text-white/75 sm:text-base">
            EV CONNECT is a marketplace for electric vehicle charging — bringing together businesses with reliable chargers and drivers who need confidence on every trip.
          </p>
        </div>
      </section>

      <div className="mx-auto max-w-6xl space-y-12 px-4 py-16 sm:px-6 lg:px-8">
        <Reveal>
          <div className="grid items-center gap-8 lg:grid-cols-2">
            <div className="overflow-hidden rounded-[26px] shadow-[0_24px_60px_-28px_rgba(7,19,33,0.4)]">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src="/images/hero-ev-car.jpg"
                alt="Sleek electric sedan charging beside a modern brushed steel pedestal"
                className="aspect-[16/10] w-full object-cover"
              />
            </div>
            <div className="space-y-4">
              <h2 className="text-2xl font-extrabold tracking-tight text-navy sm:text-3xl">
                Built around real-world destinations
              </h2>
              <p className="text-sm leading-relaxed text-muted sm:text-base">
                Instead of waiting at isolated roadside plazas, EV CONNECT helps drivers charge at hotels, cafes, malls, offices, and verified parking spaces they already visit.
              </p>
              <p className="rounded-xl border border-line bg-white p-4 text-xs leading-relaxed text-muted">
                <strong className="text-ink">Demo notice:</strong> This is a demonstration version of EV CONNECT. Listings marked <em>(Demo)</em> represent sample station data.
              </p>
              <div className="flex flex-wrap gap-3 pt-2">
                <Button asChild><Link href="/map">Explore stations <ArrowRight aria-hidden className="size-4" /></Link></Button>
                <Button asChild variant="secondary"><Link href="/contact">Contact us</Link></Button>
              </div>
            </div>
          </div>
        </Reveal>

        <div className="grid gap-5 md:grid-cols-3">
          {([
            [Zap, "Fast discovery", "Search by location, connector, charging speed, pricing, and open hours in seconds."],
            [ShieldCheck, "Verified hosts", "Partner accounts and individual locations are reviewed by platform admins before going live."],
            [Leaf, "Cleaner mobility", "Supporting both electric cars and two-wheelers to accelerate everyday zero-emission travel."],
          ] as const).map(([Icon, title, desc], i) => (
            <Reveal key={title} delay={i * 90}>
              <div className="ev-card-hover h-full rounded-[22px] border border-line bg-white p-6">
                <span className="grid size-11 place-items-center rounded-2xl bg-primary-soft text-primary">
                  <Icon aria-hidden className="size-5" />
                </span>
                <h3 className="mt-4 text-lg font-extrabold text-navy">{title}</h3>
                <p className="mt-1.5 text-sm leading-relaxed text-muted">{desc}</p>
              </div>
            </Reveal>
          ))}
        </div>
      </div>
    </div>
  );
}
