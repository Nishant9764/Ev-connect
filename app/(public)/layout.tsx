import Link from "next/link";
import { Logo } from "@/components/layouts/logo";
import { PublicHeader } from "@/components/layouts/public-header";

export default function PublicLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="flex min-h-screen flex-col">
      <PublicHeader />
      <main className="flex-1">{children}</main>
      <footer className="relative overflow-hidden border-t border-white/10 bg-navy-deep text-white">
        <div aria-hidden className="pointer-events-none absolute -top-32 left-1/2 h-64 w-[48rem] -translate-x-1/2 rounded-full bg-electric/10 blur-3xl" />
        <div className="relative mx-auto max-w-7xl px-4 py-14 sm:px-6 lg:px-8">
          <div className="grid gap-10 md:grid-cols-[1.4fr_1fr_1fr_1fr]">
            <div className="space-y-4">
              <Logo />
              <p className="max-w-xs text-sm leading-relaxed text-white/65">
                A modern marketplace connecting electric car and bike drivers with verified destination chargers at hotels, cafes, malls, and parking hubs.
              </p>
              <div className="inline-flex items-center gap-2 rounded-full border border-electric/25 bg-electric/10 px-3 py-1 text-xs font-semibold text-electric">
                <span className="size-1.5 rounded-full bg-electric" />
                Zero-friction EV charging reservations
              </div>
            </div>

            <div>
              <h3 className="mb-3 text-xs font-bold uppercase tracking-wider text-white/45">Platform</h3>
              <ul className="space-y-2.5 text-sm text-white/75">
                <li><Link href="/map" className="transition hover:text-electric">Charging map</Link></li>
                <li><Link href="/how-it-works" className="transition hover:text-electric">How it works</Link></li>
                <li><Link href="/register?type=partner" className="transition hover:text-electric">List your business</Link></li>
                <li><Link href="/login" className="transition hover:text-electric">Driver & partner login</Link></li>
              </ul>
            </div>

            <div>
              <h3 className="mb-3 text-xs font-bold uppercase tracking-wider text-white/45">Company</h3>
              <ul className="space-y-2.5 text-sm text-white/75">
                <li><Link href="/about" className="transition hover:text-electric">About EV CONNECT</Link></li>
                <li><Link href="/faq" className="transition hover:text-electric">FAQ</Link></li>
                <li><Link href="/contact" className="transition hover:text-electric">Contact us</Link></li>
              </ul>
            </div>

            <div>
              <h3 className="mb-3 text-xs font-bold uppercase tracking-wider text-white/45">Legal</h3>
              <ul className="space-y-2.5 text-sm text-white/75">
                <li><Link href="/privacy" className="transition hover:text-electric">Privacy policy</Link></li>
                <li><Link href="/terms" className="transition hover:text-electric">Terms of use</Link></li>
              </ul>
            </div>
          </div>

          <div className="mt-12 flex flex-wrap items-center justify-between gap-4 border-t border-white/10 pt-6 text-xs text-white/45">
            <p>© {new Date().getFullYear()} EV CONNECT. Powering cleaner journeys.</p>
            <p>Demo environment · Station status is updated by hosts and bookings.</p>
          </div>
        </div>
      </footer>
    </div>
  );
}
