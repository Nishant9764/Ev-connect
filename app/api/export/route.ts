import { route } from "@/lib/api";
import { dateTime } from "@/lib/format";
import { Booking } from "@/models/Booking";
import { bookingScope } from "@/services/booking.service";

// Quote every cell and neutralise spreadsheet formulas.
const cell = (v: unknown) => `"${String(v ?? "").replace(/^[=+\-@]/, "'$&").replace(/"/g, '""')}"`;

export const GET = route({ roles: ["partner", "admin"] }, async ({ user }) => {
  const rows = await Booking.find(await bookingScope(user)).sort({ start: -1 }).limit(5000)
    .populate<{ locationId: { name: string } }>("locationId", "name").lean();
  const lines = [["Reference", "Location", "Start (IST)", "Status", "Energy kWh", "Amount INR", "Commission INR", "Partner share INR"],
    ...rows.map((b) => [b.reference, b.locationId?.name, dateTime(b.start), b.status, b.energyKwh, b.finalAmount, b.commission,
      b.finalAmount == null ? "" : b.finalAmount - (b.commission ?? 0)])];
  return new Response("\uFEFF" + lines.map((l) => l.map(cell).join(",")).join("\r\n"), {
    headers: { "Content-Type": "text/csv; charset=utf-8", "Content-Disposition": 'attachment; filename="ev-connect-bookings.csv"' },
  });
});
