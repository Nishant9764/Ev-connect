import Link from "next/link";
import { Badge, Card, type Tone } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { label } from "@/lib/format";

export const PageHeader = ({ title, children }: { title: string; children?: React.ReactNode }) => (
  <div className="mb-6 flex flex-wrap items-center justify-between gap-3">
    <h1 className="text-2xl font-extrabold tracking-tight">{title}</h1>
    <div className="flex flex-wrap gap-2">{children}</div>
  </div>
);

export const Stats = ({ items }: { items: [string, string | number][] }) => (
  <dl className="mb-6 grid grid-cols-2 gap-3 lg:grid-cols-4">
    {items.map(([name, value]) => (
      <Card key={name} className="p-4 sm:p-4"><dt className="text-xs font-semibold text-muted">{name}</dt><dd className="mt-1 text-2xl font-extrabold">{value}</dd></Card>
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
  if (!rows.length) return <Card className="text-center text-sm text-muted">{empty}</Card>;
  return (
    <div className="overflow-x-auto rounded-card border border-line bg-white">
      <table className="w-full text-left text-sm">
        <thead className="bg-surface text-xs uppercase text-muted"><tr>{head.map((h) => <th key={h} className="px-4 py-3">{h}</th>)}</tr></thead>
        <tbody>{rows.map((row, i) => <tr key={i} className="border-t border-line align-top">{row.map((c, j) => <td key={j} className="px-4 py-3">{c}</td>)}</tr>)}</tbody>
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
    <nav aria-label="Pages" className="mt-4 flex items-center justify-end gap-3 text-sm">
      {page > 1 && <Button asChild variant="secondary"><Link href={href(page - 1)}>Previous</Link></Button>}
      <span>Page {page} of {pages}</span>
      {page < pages && <Button asChild variant="secondary"><Link href={href(page + 1)}>Next</Link></Button>}
    </nav>
  );
}

export function Filters({ q, status, statuses }: { q?: string; status?: string; statuses?: readonly string[] }) {
  return (
    <form className="mb-4 flex flex-wrap gap-2">
      <input name="q" defaultValue={q} placeholder="Search…" aria-label="Search" className="min-h-11 flex-1 rounded-control border border-line bg-white px-3 text-sm" />
      {statuses && (
        <select name="status" defaultValue={status ?? ""} aria-label="Status" className="min-h-11 rounded-control border border-line bg-white px-3 text-sm capitalize">
          <option value="">All statuses</option>{statuses.map((s) => <option key={s} value={s}>{label(s)}</option>)}
        </select>
      )}
      <Button variant="secondary">Apply</Button>
    </form>
  );
}
export const likeText = (q: string) => new RegExp(q.replace(/[.*+?^${}()|[\]\\]/g, "\\$&"), "i");
