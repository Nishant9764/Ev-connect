// The demo serves India only, so all times are shown and entered in IST.
export const TZ = "Asia/Kolkata";
export const rupees = (n: number) => `₹${n.toLocaleString("en-IN", { maximumFractionDigits: 2 })}`;
export const dateTime = (d: Date | string) =>
  new Intl.DateTimeFormat("en-IN", { timeZone: TZ, dateStyle: "medium", timeStyle: "short" }).format(new Date(d));
export const istDay = (d: Date | string = new Date()) => new Intl.DateTimeFormat("en-CA", { timeZone: TZ }).format(new Date(d));
export const istHour = (d: Date | string) => Number(new Intl.DateTimeFormat("en-GB", { timeZone: TZ, hour: "2-digit", hourCycle: "h23" }).format(new Date(d)));
export const istDate = (day: string, time: string) => new Date(`${day}T${time}:00+05:30`);
export const label = (s: string) => s.replace(/_/g, " ");
export function km(a: [number, number], b: [number, number]) {
  const rad = Math.PI / 180;
  const h = Math.sin(((b[1] - a[1]) * rad) / 2) ** 2 +
    Math.cos(a[1] * rad) * Math.cos(b[1] * rad) * Math.sin(((b[0] - a[0]) * rad) / 2) ** 2;
  return 12742 * Math.asin(Math.sqrt(h));
}
export const daysAgo = (n: number) => new Date(Date.now() - n * 86400_000);
