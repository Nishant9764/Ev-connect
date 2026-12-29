import Link from "next/link";
import {
  ArrowRight,
  BarChart3,
  BatteryCharging,
  Bike,
  Building2,
  CalendarCheck,
  Car,
  CheckCircle2,
  Clock,
  MapPin,
  PlugZap,
  QrCode,
  Route,
  ShieldCheck,
  Sparkles,
  Zap,
} from "lucide-react";
import { EVScene3D } from "@/components/landing/ev-scene-3d";
import { Reveal } from "@/components/landing/reveal";
import { Button } from "@/components/ui/button";

const features = [
  {
    icon: MapPin,
    title: "Find chargers on a live map",
    text: "Filter verified stations by AC/DC speed, connector type, price per kWh, amenities, and real-time slot availability.",
    tag: "Discovery",
  },
  {
    icon: CalendarCheck,
    title: "Reserve before you arrive",
    text: "Lock your connector window, receive a QR check-in code instantly, and pay simply at the charging location.",
    tag: "Bookings",
  },
  {
    icon: Route,
    title: "Smart road-trip planner",
    text: "Enter your battery level, reserve margin, and EV range to discover ideal charging stops directly along your route.",
    tag: "Routing",
  },
] as const;

const steps = [
  {
    step: "01",
    icon: MapPin,
    title: "Discover & filter",
    text: "Pick a cafe, hotel, mall, or hub with the exact CCS2, Type 2, or fast-charge socket that matches your EV car or bike.",
  },
  {
    step: "02",
    icon: QrCode,
    title: "Book & get QR code",
    text: "Choose a convenient slot in seconds. Your host confirms and your unique check-in pass appears immediately.",
  },
  {
    step: "03",
    icon: PlugZap,
    title: "Plug in & recharge",
    text: "Roll in, scan your code, connect the socket, and relax while your vehicle charges safely with transparent kWh billing.",
  },
] as const;

const partnerPerks = [
  "List multiple locations, sockets, and dynamic kWh pricing",
  "Accept bookings, check drivers in with QR verification",
  "Track daily earnings, utilization charts, and customer reviews",
  "Admin-verified trust badge that boosts driver discovery",
] as const;

export default function Home() {
  return (
    <div className="overflow-x-clip">
      {/* FULL-BLEED 3D HERO */}
      <section className="relative overflow-hidden bg-navy-deep text-white">
        {/* Ambient Aurora & Animated Cyber Grid */}
        <div aria-hidden className="hero-grid animate-grid-drift pointer-events-none absolute inset-0 opacity-60" />
        <div
          aria-hidden
          className="animate-aurora pointer-events-none absolute -top-44 left-1/4 h-[34rem] w-[34rem] rounded-full bg-electric/18 blur-[120px]"
        />
        <div
          aria-hidden
          className="animate-aurora pointer-events-none absolute -bottom-32 right-0 h-[30rem] w-[30rem] rounded-full bg-cyan-glow/14 blur-[120px] [animation-delay:-5s]"
        />
        <div aria-hidden className="pointer-events-none absolute inset-x-0 bottom-0 h-28 bg-gradient-to-t from-surface to-transparent" />

        <div className="relative mx-auto max-w-7xl px-4 pb-24 pt-12 sm:px-6 sm:pt-16 lg:px-8 lg:pb-32 lg:pt-20">
          <div className="grid items-center gap-10 lg:grid-cols-[0.88fr_1.32fr] lg:gap-10">
            {/* Hero Left Copy */}
            <div className="space-y-6">
              <div className="animate-fade-up inline-flex items-center gap-2 rounded-full border border-electric/30 bg-electric/10 px-3.5 py-1.5 text-xs font-bold tracking-wide text-electric backdrop-blur-md">
                <Sparkles aria-hidden className="size-3.5" />
                Next-gen EV charging marketplace
              </div>

              <h1 className="animate-fade-up-delay-1 text-4xl font-extrabold leading-[1.06] tracking-[-0.035em] sm:text-5xl lg:text-6xl">
                Power up where you{" "}
                <span className="text-gradient">already stop</span>
              </h1>

              <p className="animate-fade-up-delay-2 max-w-xl text-base leading-relaxed text-white/72 sm:text-lg">
                Connect your electric car or bike to verified chargers at hotels, cafes, malls, and parking hubs. Reserve a socket in seconds, plug in effortlessly, and keep moving.
              </p>

              <div className="animate-fade-up-delay-3 flex flex-wrap items-center gap-3 pt-1">
                <Button asChild variant="electric" className="min-h-12 px-6 text-sm">
                  <Link href="/map">
                    Explore charging map
                    <ArrowRight aria-hidden className="size-4" />
                  </Link>
                </Button>
                <Button asChild variant="glass" className="min-h-12 px-6 text-sm">
                  <Link href="/register?type=partner">
                    List your business
                  </Link>
                </Button>
              </div>

              {/* Compact Capability Badges */}
              <div className="animate-fade-up-delay-3 flex flex-wrap items-center gap-x-6 gap-y-3 pt-4 text-xs font-semibold text-white/65">
                <span className="inline-flex items-center gap-2">
                  <Car aria-hidden className="size-4 text-electric" />
                  EV Cars &amp; SUVs
                </span>
                <span className="inline-flex items-center gap-2">
                  <Bike aria-hidden className="size-4 text-cyan-glow" />
                  E-Bikes &amp; Scooters
                </span>
                <span className="inline-flex items-center gap-2">
                  <ShieldCheck aria-hidden className="size-4 text-electric" />
                  Admin-verified hosts
                </span>
              </div>
            </div>

            {/* Hero Right Interactive 3D Scene */}
            <div className="animate-fade-up-delay-2 relative">
              <div aria-hidden className="pointer-events-none absolute -inset-4 rounded-[34px] bg-gradient-to-tr from-electric/20 via-transparent to-cyan-glow/20 blur-2xl" />
              <EVScene3D />
            </div>
          </div>
        </div>
      </section>

      {/* FLOATING CORE FEATURES */}
      <section className="relative z-10 mx-auto -mt-14 max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="grid gap-4 md:grid-cols-3">
          {features.map((f, i) => {
            const Icon = f.icon;
            return (
              <Reveal key={f.title} delay={i * 90}>
                <article className="ev-card-hover group relative h-full overflow-hidden rounded-[22px] border border-line/90 bg-white p-6 shadow-[0_18px_40px_-24px_rgba(7,19,33,0.22)] sm:p-7">
                  <div className="pointer-events-none absolute right-0 top-0 h-28 w-28 translate-x-8 -translate-y-8 rounded-full bg-electric/10 blur-2xl transition-transform duration-500 group-hover:scale-150" />
                  <div className="flex items-center justify-between gap-2">
                    <div className="grid size-12 place-items-center rounded-2xl bg-gradient-to-br from-navy to-navy-soft text-electric shadow-[0_8px_18px_-8px_rgba(7,19,33,0.65)] transition-transform duration-300 group-hover:scale-105 group-hover:-rotate-3">
                      <Icon aria-hidden className="size-5" />
                    </div>
                    <span className="rounded-full bg-primary-soft px-2.5 py-1 text-[11px] font-bold uppercase tracking-wider text-primary">
                      {f.tag}
                    </span>
                  </div>
                  <h2 className="mt-5 text-lg font-extrabold tracking-tight text-ink">{f.title}</h2>
                  <p className="mt-2 text-sm leading-relaxed text-muted">{f.text}</p>
                </article>
              </Reveal>
            );
          })}
        </div>
      </section>

      {/* STATS STRIP */}
      <section className="mx-auto max-w-7xl px-4 py-14 sm:px-6 lg:px-8">
        <Reveal>
          <div className="grid grid-cols-2 gap-4 rounded-[24px] border border-line bg-white p-6 shadow-[0_10px_30px_-24px_rgba(7,19,33,0.18)] sm:p-8 lg:grid-cols-4">
            {[
              ["AC & DC", "Up to 150 kW fast charging"],
              ["CCS2 · Type 2", "Cars, SUVs, scooters & bikes"],
              ["QR Check-in", "Instant booking confirmation"],
              ["0 Hidden Fees", "Transparent per-kWh pricing"],
            ].map(([value, label]) => (
              <div key={value} className="space-y-1 border-l-2 border-electric/60 pl-4">
                <p className="text-xl font-extrabold tracking-tight text-navy sm:text-2xl">{value}</p>
                <p className="text-xs font-medium text-muted sm:text-sm">{label}</p>
              </div>
            ))}
          </div>
        </Reveal>
      </section>

      {/* VISUAL HARDWARE & VEHICLE BENTO SHOWCASE */}
      <section className="mx-auto max-w-7xl px-4 pb-20 sm:px-6 lg:px-8">
        <Reveal className="mb-10 flex flex-wrap items-end justify-between gap-4">
          <div className="max-w-2xl">
            <span className="inline-flex items-center gap-1.5 rounded-full bg-primary-soft px-3 py-1 text-xs font-bold uppercase tracking-wider text-primary">
              <Zap aria-hidden className="size-3.5" /> Built for every socket
            </span>
            <h2 className="mt-3 text-3xl font-extrabold tracking-[-0.03em] text-navy sm:text-4xl">
              From urban <span className="text-gradient-dark">e-bikes</span> to highway fast chargers
            </h2>
          </div>
          <Button asChild variant="secondary">
            <Link href="/how-it-works">See how it works <ArrowRight aria-hidden className="size-4" /></Link>
          </Button>
        </Reveal>

        <div className="grid gap-5 lg:grid-cols-12">
          {/* Large Socket Close-Up Feature Card */}
          <Reveal className="lg:col-span-7">
            <div className="group relative h-full min-h-[340px] overflow-hidden rounded-[26px] bg-navy-deep shadow-[0_24px_60px_-28px_rgba(7,19,33,0.45)] sm:min-h-[420px]">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src="/images/charging-socket-closeup.jpg"
                alt="Close-up of a CCS2 EV charging connector plugged into a glowing emerald socket"
                className="absolute inset-0 h-full w-full object-cover transition-transform duration-700 group-hover:scale-105"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-navy-deep via-navy-deep/35 to-transparent" />
              <div className="relative flex h-full flex-col justify-between p-6 text-white sm:p-8">
                <div className="flex flex-wrap gap-2">
                  {["CCS2 DC", "Type 2 AC", "Bharat DC-001", "CHAdeMO"].map((c) => (
                    <span
                      key={c}
                      className="rounded-full border border-white/20 bg-navy-deep/60 px-3 py-1 text-xs font-bold backdrop-blur-md"
                    >
                      {c}
                    </span>
                  ))}
                </div>
                <div className="max-w-md space-y-2">
                  <div className="inline-flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-electric">
                    <BatteryCharging aria-hidden className="size-4" />
                    Smart connector matching
                  </div>
                  <h3 className="text-2xl font-extrabold tracking-tight sm:text-3xl">
                    Never arrive at the wrong plug again
                  </h3>
                  <p className="text-sm leading-relaxed text-white/78">
                    Save your vehicle&apos;s socket profile once. EV CONNECT automatically checks plug compatibility and flags kW speed before you book.
                  </p>
                </div>
              </div>
            </div>
          </Reveal>

          {/* Right Stacked Column */}
          <div className="grid gap-5 lg:col-span-5">
            {/* E-Bike Card */}
            <Reveal delay={100}>
              <div className="group relative min-h-[205px] overflow-hidden rounded-[26px] bg-navy-deep shadow-[0_24px_60px_-28px_rgba(7,19,33,0.4)]">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src="/images/ev-bike-charging.jpg"
                  alt="Electric motorcycle charging at a sleek modern urban charging pedestal"
                  className="absolute inset-0 h-full w-full object-cover transition-transform duration-700 group-hover:scale-105"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-navy-deep/95 via-navy-deep/40 to-transparent" />
                <div className="relative flex h-full flex-col justify-end p-6 text-white">
                  <span className="mb-1 inline-flex w-fit items-center gap-1.5 text-xs font-bold text-cyan-glow">
                    <Bike aria-hidden className="size-3.5" /> Two-wheelers welcome
                  </span>
                  <h3 className="text-xl font-extrabold tracking-tight">Fast top-ups for E-Bikes &amp; scooters</h3>
                  <p className="mt-1 text-xs text-white/75">Dedicated urban pedestals for daily city commuters.</p>
                </div>
              </div>
            </Reveal>

            {/* Animated Power Flow Card */}
            <Reveal delay={180}>
              <div className="relative overflow-hidden rounded-[26px] border border-navy/10 bg-gradient-to-br from-navy to-navy-soft p-6 text-white shadow-[0_24px_60px_-28px_rgba(7,19,33,0.4)]">
                <div aria-hidden className="pointer-events-none absolute -right-10 -top-10 size-40 rounded-full bg-electric/15 blur-2xl" />
                <div className="flex items-center justify-between text-xs font-bold uppercase tracking-wider text-electric">
                  <span>Live Energy Handshake</span>
                  <Clock aria-hidden className="size-4" />
                </div>

                {/* Animated SVG cable pulse */}
                <svg viewBox="0 0 360 72" className="my-4 h-16 w-full" aria-hidden>
                  <rect x="6" y="18" width="58" height="36" rx="10" fill="#0d2238" stroke="#2ee68a" strokeWidth="2" />
                  <text x="35" y="40" textAnchor="middle" fill="#2ee68a" fontSize="11" fontWeight="800">HUB</text>
                  <path d="M64 36 C 125 36, 130 14, 180 36 S 235 58, 296 36" fill="none" stroke="rgba(255,255,255,0.14)" strokeWidth="5" strokeLinecap="round" />
                  <path d="M64 36 C 125 36, 130 14, 180 36 S 235 58, 296 36" fill="none" stroke="#2ee68a" strokeWidth="3.5" strokeLinecap="round" className="animate-energy-dash" />
                  <rect x="296" y="18" width="58" height="36" rx="10" fill="#0d2238" stroke="#18d7ff" strokeWidth="2" />
                  <text x="325" y="40" textAnchor="middle" fill="#18d7ff" fontSize="11" fontWeight="800">EV</text>
                </svg>

                <div className="space-y-1.5">
                  <div className="flex items-center justify-between text-xs font-semibold text-white/75 tabular-nums">
                    <span>Simulated fast-charge session</span>
                    <span className="text-electric">Up to 80% in 28 min</span>
                  </div>
                  <div className="h-2 w-full overflow-hidden rounded-full bg-white/10">
                    <div className="animate-charge-bar h-full rounded-full bg-gradient-to-r from-electric to-cyan-glow" />
                  </div>
                </div>
              </div>
            </Reveal>
          </div>
        </div>
      </section>

      {/* HOW IT WORKS 3-STEP FLOW */}
      <section className="relative bg-white py-20">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <Reveal className="mx-auto mb-14 max-w-2xl text-center">
            <span className="inline-flex items-center gap-1.5 rounded-full bg-primary-soft px-3 py-1 text-xs font-bold uppercase tracking-wider text-primary">
              Simple 3-step journey
            </span>
            <h2 className="mt-3 text-3xl font-extrabold tracking-[-0.03em] text-navy sm:text-4xl">
              From map search to full charge
            </h2>
            <p className="mt-3 text-sm leading-relaxed text-muted sm:text-base">
              No guesswork, no waiting in line, no app clutter. Reserve your socket before leaving home.
            </p>
          </Reveal>

          <div className="relative grid gap-6 md:grid-cols-3">
            {/* Connector line on desktop */}
            <div aria-hidden className="pointer-events-none absolute left-1/6 right-1/6 top-12 hidden h-px bg-gradient-to-r from-transparent via-primary/30 to-transparent md:block" />
            {steps.map((s, i) => {
              const Icon = s.icon;
              return (
                <Reveal key={s.step} delay={i * 100}>
                  <div className="ev-card-hover relative rounded-[24px] border border-line bg-surface/60 p-7">
                    <div className="mb-5 flex items-center justify-between">
                      <span className="grid size-13 place-items-center rounded-2xl bg-white text-primary shadow-[0_10px_22px_-10px_rgba(10,125,75,0.35)] ring-1 ring-primary/15">
                        <Icon aria-hidden className="size-6" />
                      </span>
                      <span className="text-4xl font-black tracking-tight text-navy/10">{s.step}</span>
                    </div>
                    <h3 className="text-lg font-extrabold tracking-tight text-navy">{s.title}</h3>
                    <p className="mt-2 text-sm leading-relaxed text-muted">{s.text}</p>
                  </div>
                </Reveal>
              );
            })}
          </div>
        </div>
      </section>

      {/* FOR CHARGING PARTNERS SPOTLIGHT */}
      <section className="mx-auto max-w-7xl px-4 py-20 sm:px-6 lg:px-8">
        <div className="grid items-center gap-8 lg:grid-cols-[1.05fr_1fr] lg:gap-12">
          <Reveal>
            <div className="group relative overflow-hidden rounded-[28px] shadow-[0_30px_70px_-30px_rgba(7,19,33,0.45)]">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src="/images/station-cafe-hub.jpg"
                alt="Boutique cafe and hotel courtyard with modern EV charging pedestals at dusk"
                className="aspect-[16/10] w-full object-cover transition-transform duration-700 group-hover:scale-105"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-navy-deep/80 via-transparent to-transparent" />
              <div className="glass-dark absolute bottom-4 left-4 right-4 flex flex-wrap items-center justify-between gap-3 rounded-2xl px-4 py-3 text-white sm:bottom-6 sm:left-6 sm:right-6">
                <div className="flex items-center gap-2.5">
                  <span className="grid size-9 place-items-center rounded-xl bg-electric/20 text-electric">
                    <BarChart3 aria-hidden className="size-4" />
                  </span>
                  <div>
                    <p className="text-xs font-bold">Partner Host Hub</p>
                    <p className="text-[11px] text-white/65">Hotels · Cafes · Malls · Parking</p>
                  </div>
                </div>
                <span className="rounded-full bg-electric/20 px-2.5 py-1 text-[11px] font-bold text-electric">
                  Verified Listing
                </span>
              </div>
            </div>
          </Reveal>

          <Reveal delay={120} className="space-y-6">
            <span className="inline-flex items-center gap-1.5 rounded-full bg-primary-soft px-3 py-1 text-xs font-bold uppercase tracking-wider text-primary">
              <Building2 aria-hidden className="size-3.5" /> For Charging Partners
            </span>
            <h2 className="text-3xl font-extrabold tracking-[-0.03em] text-navy sm:text-4xl">
              Turn parking bays into high-intent revenue
            </h2>
            <p className="text-sm leading-relaxed text-muted sm:text-base">
              Manage all your branches, charger sockets, hourly availability, bookings, QR check-ins, and earnings analytics from one clean dashboard designed for busy operators.
            </p>
            <ul className="space-y-3">
              {partnerPerks.map((perk) => (
                <li key={perk} className="flex items-start gap-2.5 text-sm font-medium text-ink/90">
                  <CheckCircle2 aria-hidden className="mt-0.5 size-4.5 shrink-0 text-primary" />
                  {perk}
                </li>
              ))}
            </ul>
            <div className="flex flex-wrap gap-3 pt-2">
              <Button asChild className="min-h-12 px-6">
                <Link href="/register?type=partner">
                  Become a partner <ArrowRight aria-hidden className="size-4" />
                </Link>
              </Button>
              <Button asChild variant="secondary" className="min-h-12 px-6">
                <Link href="/contact">Talk to our team</Link>
              </Button>
            </div>
          </Reveal>
        </div>
      </section>

      {/* BOTTOM AURORA CTA BANNER */}
      <section className="mx-auto max-w-7xl px-4 pb-20 sm:px-6 lg:px-8">
        <Reveal>
          <div className="relative overflow-hidden rounded-[30px] bg-navy-deep px-6 py-14 text-center text-white shadow-[0_32px_80px_-28px_rgba(4,11,20,0.65)] sm:px-12 sm:py-16">
            <div aria-hidden className="hero-grid pointer-events-none absolute inset-0 opacity-45" />
            <div aria-hidden className="animate-aurora pointer-events-none absolute -top-24 left-1/2 h-80 w-[36rem] -translate-x-1/2 rounded-full bg-electric/22 blur-[100px]" />
            <div className="relative mx-auto max-w-2xl space-y-5">
              <h2 className="text-3xl font-extrabold tracking-[-0.03em] sm:text-5xl">
                Ready for <span className="text-gradient">effortless charging?</span>
              </h2>
              <p className="text-sm leading-relaxed text-white/75 sm:text-base">
                Create your free driver account to save vehicles, book chargers in advance, and plan stress-free electric road trips.
              </p>
              <div className="flex flex-wrap justify-center gap-3 pt-2">
                <Button asChild variant="electric" className="min-h-12 px-7">
                  <Link href="/register">
                    Create free account <ArrowRight aria-hidden className="size-4" />
                  </Link>
                </Button>
                <Button asChild variant="glass" className="min-h-12 px-7">
                  <Link href="/map">Browse stations</Link>
                </Button>
              </div>
            </div>
          </div>
        </Reveal>
      </section>
    </div>
  );
}
