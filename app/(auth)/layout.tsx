import Link from "next/link";
import { ArrowLeft, ShieldCheck, Zap } from "lucide-react";
import { Logo } from "@/components/layouts/logo";

export default function AuthLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="grid min-h-screen bg-surface lg:grid-cols-[1.08fr_1fr]">
      {/* Left Visual Showcase Panel (desktop) */}
      <aside className="relative hidden overflow-hidden bg-navy-deep p-10 text-white lg:flex lg:flex-col lg:justify-between">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src="/images/auth-backdrop.jpg"
          alt="Luxury electric SUV charging in a modern architectural underground bay"
          className="absolute inset-0 h-full w-full object-cover object-center opacity-90"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-navy-deep via-navy-deep/40 to-navy-deep/65" />
        <div aria-hidden className="animate-aurora pointer-events-none absolute -bottom-24 -left-16 h-80 w-80 rounded-full bg-electric/20 blur-[100px]" />

        <div className="relative z-10 flex items-center justify-between">
          <Logo />
          <Link
            href="/"
            className="inline-flex items-center gap-1.5 rounded-full border border-white/15 bg-navy-deep/50 px-3.5 py-1.5 text-xs font-semibold text-white/80 backdrop-blur-md transition hover:border-electric/45 hover:text-white"
          >
            <ArrowLeft aria-hidden className="size-3.5" />
            Back to site
          </Link>
        </div>

        <div className="relative z-10 max-w-md space-y-6">
          <div className="glass-dark inline-flex items-center gap-3 rounded-2xl px-4 py-3">
            <span className="grid size-10 place-items-center rounded-xl bg-electric/20 text-electric">
              <Zap aria-hidden className="size-5 fill-electric" />
            </span>
            <div>
              <p className="text-xs font-bold text-electric">Seamless EV Charging Network</p>
              <p className="text-[11px] text-white/70">Cars · SUVs · E-Bikes · Commercial Hubs</p>
            </div>
          </div>

          <div className="space-y-2.5">
            <h2 className="text-3xl font-extrabold leading-tight tracking-[-0.03em]">
              Plug into smarter electric mobility.
            </h2>
            <p className="text-sm leading-relaxed text-white/72">
              Find verified charging sockets across cafes, hotels, and parking operators — reserve slots ahead of time and manage your EV journey from one place.
            </p>
          </div>

          <div className="flex items-center gap-2 text-xs font-semibold text-white/65">
            <ShieldCheck aria-hidden className="size-4 text-electric" />
            <span>Protected sessions &amp; verified charging partner listings</span>
          </div>
        </div>
      </aside>

      {/* Right Auth Form Panel */}
      <main className="relative flex flex-col items-center justify-center px-4 py-10 sm:px-8">
        <div aria-hidden className="pointer-events-none absolute right-0 top-0 h-72 w-72 rounded-full bg-electric/10 blur-[100px]" />

        <div className="relative mb-6 flex w-full max-w-md items-center justify-between lg:hidden">
          <Logo className="text-navy" />
          <Link href="/" className="inline-flex items-center gap-1 text-xs font-semibold text-muted hover:text-navy">
            <ArrowLeft aria-hidden className="size-3.5" /> Home
          </Link>
        </div>

        <div className="animate-fade-up relative w-full max-w-md rounded-[26px] border border-line/90 bg-white p-6 shadow-[0_24px_60px_-28px_rgba(7,19,33,0.18),0_2px_8px_-2px_rgba(7,19,33,0.04)] sm:p-8">
          {children}
        </div>

        <p className="relative mt-6 text-center text-xs text-muted">
          © {new Date().getFullYear()} EV CONNECT ·{" "}
          <Link href="/privacy" className="hover:text-primary hover:underline">Privacy</Link> ·{" "}
          <Link href="/terms" className="hover:text-primary hover:underline">Terms</Link>
        </p>
      </main>
    </div>
  );
}
