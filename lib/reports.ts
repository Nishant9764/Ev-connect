import { istDay, istHour } from "./format";

type Row = { start: Date; status: string; finalAmount?: number | null };

/** Series for the last `days` days plus demand by hour, from real bookings. */
export function bookingSeries(rows: Row[], days = 14) {
  const keys = Array.from({ length: days }, (_, i) => istDay(new Date(Date.now() - (days - 1 - i) * 86400_000)));
  const real = rows.filter((r) => !["cancelled", "rejected", "expired"].includes(r.status));
  return {
    daily: keys.map((k) => ({ name: k.slice(5), value: real.filter((r) => istDay(r.start) === k).length })),
    revenue: keys.map((k) => ({ name: k.slice(5), value: rows.filter((r) => r.status === "completed" && istDay(r.start) === k).reduce((n, r) => n + (r.finalAmount ?? 0), 0) })),
    hours: Array.from({ length: 24 }, (_, h) => ({ name: `${h}`, value: real.filter((r) => istHour(r.start) === h).length })),
  };
}
