import type { ComponentProps } from "react";
import { cn } from "@/lib/utils/cn";

export const Card = ({ className, ...props }: ComponentProps<"div">) =>
  <div className={cn("rounded-card border border-line bg-white p-5 shadow-sm sm:p-6", className)} {...props} />;

const tones = {
  success: "bg-emerald-50 text-emerald-800", danger: "bg-red-50 text-danger",
  warning: "bg-amber-50 text-warning", info: "bg-blue-50 text-info", neutral: "bg-slate-100 text-slate-700",
};
export type Tone = keyof typeof tones;

export const Badge = ({ tone = "neutral", children }: { tone?: Tone; children: React.ReactNode }) =>
  <span className={cn("inline-block rounded-full px-2.5 py-1 text-xs font-semibold capitalize", tones[tone])}>{children}</span>;

export const Alert = ({ tone, children }: { tone: Tone; children: React.ReactNode }) =>
  <div role={tone === "danger" ? "alert" : "status"} className={cn("rounded-control px-4 py-3 text-sm", tones[tone])}>{children}</div>;

export const Skeleton = ({ className }: { className?: string }) =>
  <div className={cn("animate-pulse rounded-control bg-slate-200", className)} />;

export function EmptyState({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <div className="rounded-card border border-dashed border-line p-8 text-center">
      <h2 className="font-bold">{title}</h2>
      <p className="mx-auto mt-1 max-w-md text-sm text-muted">{children}</p>
    </div>
  );
}
