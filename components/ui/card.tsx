import type { ComponentProps } from "react";
import { cn } from "@/lib/utils/cn";

export const Card = ({ className, ...props }: ComponentProps<"div">) => (
  <div
    className={cn(
      "rounded-card border border-line/90 bg-white p-5 shadow-[0_10px_30px_-20px_rgba(7,19,33,0.18),0_2px_6px_-2px_rgba(7,19,33,0.04)] transition-colors sm:p-6",
      className,
    )}
    {...props}
  />
);

const tones = {
  success: "bg-emerald-50 text-emerald-800 ring-1 ring-inset ring-emerald-600/20",
  danger: "bg-red-50 text-danger ring-1 ring-inset ring-red-600/20",
  warning: "bg-amber-50 text-warning ring-1 ring-inset ring-amber-600/20",
  info: "bg-sky-50 text-info ring-1 ring-inset ring-sky-600/20",
  neutral: "bg-slate-100 text-slate-700 ring-1 ring-inset ring-slate-500/15",
};
export type Tone = keyof typeof tones;

export const Badge = ({ tone = "neutral", children }: { tone?: Tone; children: React.ReactNode }) => (
  <span className={cn("inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-xs font-semibold capitalize tracking-[0.01em]", tones[tone])}>
    {children}
  </span>
);

export const Alert = ({ tone, children }: { tone: Tone; children: React.ReactNode }) => (
  <div
    role={tone === "danger" ? "alert" : "status"}
    className={cn("rounded-control px-4 py-3 text-sm leading-relaxed font-medium", tones[tone])}
  >
    {children}
  </div>
);

export const Skeleton = ({ className }: { className?: string }) => (
  <div className={cn("ev-skeleton rounded-control", className)} />
);

export function EmptyState({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <div className="rounded-card border border-dashed border-primary/25 bg-white/70 p-10 text-center">
      <div className="mx-auto mb-3 grid size-11 place-items-center rounded-2xl bg-primary-soft text-primary">
        <span className="text-lg font-black">⚡</span>
      </div>
      <h2 className="font-bold text-ink">{title}</h2>
      <p className="mx-auto mt-1.5 max-w-md text-sm text-muted">{children}</p>
    </div>
  );
}
