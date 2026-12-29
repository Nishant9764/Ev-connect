import Link from "next/link";
import { Search } from "lucide-react";
import { Badge, Card, type Tone } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { label } from "@/lib/format";

export const PageHeader = ({ title, children }: { title: string; children?: React.ReactNode }) => (
  <div className="mb-7 flex flex-wrap items-center justify-between gap-4 border-b border-line/80 pb-5">
    <h1 className="text-2xl font-extrabold tracking-[-0.03em] text-navy sm:text-3xl">{title}</h1>
    <div className="flex flex-wrap gap-2">{children}</div>
  </div>
);

export const Stats = ({ items }: { items: [string, string | number][] }) => (
  <dl className="mb-6 grid grid-cols-2 gap-3 sm:gap-4 lg:grid-cols-4">
    {items.map(([name, value]) => (
      <Card
        key={name}
        className="ev-card-hover relative overflow-hidden p-4 sm:p-5"
      >
        <div aria-hidden className="pointer-events-none absolute inset-x-0 top-0 h-[3px] bg-gradient-to-r from-primary via-electric to-cyan-glow opacity-80" />
        <dt className="text-xs font-semibold tracking-wide text-muted">{name}</dt>
        <dd className="mt-1.5 text-2xl font-extrabold tracking-tight text-navy tabular-nums sm:text-[26px]">{value}</dd>
      </Card>
    ))}
  </dl>
);

const tones: Record<string, Tone> = {
  approved: "success", confirmed: "success", completed: "success", active: "success", available: "success", answered: "success",
  pending: "warning", submitted: "warning", under_review: "warning", limited: "warning", open: "warning", maintenance: "warning",
  rejected: "danger", suspended: "danger", cancelled: "danger", no_show: "danger", occupied: "danger",
  checked_in: "info",
};
export const Status = ({ value }: { value: string }) => <Badge tone={tones[value] ?? "neutral"}>{label(value)}</Badge>;

export function Table({ head, rows, empty }: { head: string[]; rows: React.ReactNode[][]; empty: string }) {
  if (!rows.length) return <Card className="py-12 text-center text-sm text-muted">{empty}</Card>;
  return (
    <div className="overflow-x-auto rounded-card border border-line/90 bg-white shadow-[0_12px_32px_-24px_rgba(7,19,33,0.18)]">
      <table className="w-full text-left text-sm">
        <thead className="border-b border-line bg-surface/80 text-[11px] font-bold uppercase tracking-wider text-muted">
          <tr>{head.map((h) => <th key={h} className="whitespace-nowrap px-4 py-3.5">{h}</th>)}</tr>
        </thead>
        <tbody>
          {rows.map((row, i) => (
            <tr key={i} className="border-t border-line/70 align-top transition-colors first:border-t-0 hover:bg-primary-soft/28">
              {row.map((c, j) => <td key={j} className="px-4 py-3.5">{c}</td>)}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

export const PAGE_SIZE = 10;
export const pageNumber = (value?: string) => Math.max(1, Math.floor(Number(value) || 1));

export function Pagination({ page, total, query = {} }: { page: number; total: number; query?: Record<string, string | undefined> }) {
  const pages = Math.ceil(total / PAGE_SIZE);
  if (pages <= 1) return null;
  const href = (p: number) => `?${new URLSearchParams({ ...Object.fromEntries(Object.entries(query).filter(([, v]) => v)) as Record<string, string>, page: String(p) })}`;
  return (
    <nav aria-label="Pages" className="mt-5 flex items-center justify-end gap-3 text-sm">
      {page > 1 && <Button asChild variant="secondary"><Link href={href(page - 1)}>Previous</Link></Button>}
      <span className="rounded-full bg-white px-3.5 py-2 text-xs font-semibold text-muted ring-1 ring-line tabular-nums">Page {page} of {pages}</span>
      {page < pages && <Button asChild variant="secondary"><Link href={href(page + 1)}>Next</Link></Button>}
    </nav>
  );
}

export function Filters({ q, status, statuses }: { q?: string; status?: string; statuses?: readonly string[] }) {
  return (
    <form className="mb-5 flex flex-wrap gap-2 rounded-2xl border border-line/80 bg-white p-2.5 shadow-[0_8px_24px_-20px_rgba(7,19,33,0.16)]">
      <div className="relative flex-1 min-w-[180px]">
        <Search aria-hidden className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted" />
        <input
          name="q"
          defaultValue={q}
          placeholder="Search…"
          aria-label="Search"
          className="min-h-10 w-full rounded-control border border-line bg-surface/50 pl-9 pr-3 text-sm transition focus:border-primary focus:bg-white focus:outline-none focus:ring-4 focus:ring-primary/12"
        />
      </div>
      {statuses && (
        <select
          name="status"
          defaultValue={status ?? ""}
          aria-label="Status"
          className="min-h-10 cursor-pointer rounded-control border border-line bg-surface/50 px-3 text-sm capitalize transition focus:border-primary focus:bg-white focus:outline-none focus:ring-4 focus:ring-primary/12"
        >
          <option value="">All statuses</option>
          {statuses.map((s) => <option key={s} value={s}>{label(s)}</option>)}
        </select>
      )}
      <Button variant="secondary" className="min-h-10">Apply</Button>
    </form>
  );
}
export const likeText = (q: string) => new RegExp(q.replace(/[.*+?^${}()|[\]\\]/g, "\\$&"), "i");
