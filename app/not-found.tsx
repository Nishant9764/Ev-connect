import Link from "next/link";
import { ArrowLeft, Zap } from "lucide-react";
import { Button } from "@/components/ui/button";

export default function NotFound() {
  return (
    <main className="relative flex min-h-screen flex-col items-center justify-center overflow-hidden bg-navy-deep px-4 text-center text-white">
      <div aria-hidden className="hero-grid pointer-events-none absolute inset-0 opacity-45" />
      <div aria-hidden className="animate-aurora pointer-events-none absolute h-80 w-80 rounded-full bg-electric/15 blur-[110px]" />
      <div className="relative space-y-5">
        <span className="mx-auto grid size-16 place-items-center rounded-2xl border border-electric/30 bg-electric/10 text-electric">
          <Zap aria-hidden className="size-8" />
        </span>
        <p className="text-7xl font-black tracking-tighter text-gradient">404</p>
        <h1 className="text-2xl font-extrabold tracking-tight">Route disconnected</h1>
        <p className="mx-auto max-w-sm text-sm text-white/70">
          We couldn&apos;t find that page. Let&apos;s route you back to the EV CONNECT charging network.
        </p>
        <div className="pt-2">
          <Button asChild variant="electric">
            <Link href="/"><ArrowLeft aria-hidden className="size-4" /> Go home</Link>
          </Button>
        </div>
      </div>
    </main>
  );
}
