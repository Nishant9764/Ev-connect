import Link from "next/link";
import { Zap } from "lucide-react";
import { cn } from "@/lib/utils/cn";

export const Logo = ({ className }: { className?: string }) => (
  <Link
    href="/"
    className={cn(
      "group inline-flex items-center gap-2.5 text-lg font-extrabold tracking-tight transition-opacity hover:opacity-95",
      className,
    )}
  >
    <span className="relative grid size-9 place-items-center rounded-xl bg-gradient-to-br from-electric via-emerald-400 to-cyan-glow text-navy shadow-[0_6px_18px_-4px_rgba(46,230,138,0.65)] transition-transform duration-300 group-hover:scale-105 group-hover:rotate-3">
      <Zap aria-hidden className="size-4.5 fill-navy stroke-[2.2]" />
    </span>
    <span className="flex items-baseline gap-1">
      <span className="tracking-[-0.03em]">EV</span>
      <span className="font-extrabold tracking-[0.04em] text-electric">CONNECT</span>
    </span>
  </Link>
);
