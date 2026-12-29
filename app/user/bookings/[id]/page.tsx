import { notFound } from "next/navigation";
import { isValidObjectId } from "mongoose";
import { QrCode } from "lucide-react";
import QRCode from "qrcode";
import { ActionButton } from "@/components/common/action-button";
import { ApiForm } from "@/components/common/api-form";
import { PageHeader, Status } from "@/components/common/page";
import { directionsUrl } from "@/components/stations/station-card";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { requireRole } from "@/lib/auth/dal";
import { dateTime, label, rupees } from "@/lib/format";
import { Booking } from "@/models/Booking";
import { Review } from "@/models/misc";

export default async function Page({ params }: { params: Promise<{ id: string }> }) {
  const user = await requireRole("user");
  const { id } = await params;
  if (!isValidObjectId(id)) notFound();
  const b = await Booking.findOne({ _id: id, userId: user.id })
    .populate<{ locationId: { name: string; address: string; geo: { coordinates: number[] } } }>("locationId", "name address geo")
    .populate<{ chargerId: { name: string; powerKw: number } | null }>("chargerId", "name powerKw").lean();
  if (!b) notFound();
  const review = await Review.findOne({ bookingId: b._id }).lean();
  const qr = b.status === "confirmed" ? await QRCode.toDataURL(b.checkInCode, { width: 200 }) : null;
  const [lng, lat] = b.locationId.geo.coordinates;
  return (
    <>
      <PageHeader title={`Booking ${b.reference}`}><Status value={b.status!} /></PageHeader>
      <div className="grid items-start gap-5 lg:grid-cols-2">
        <Card className="space-y-2 text-sm">
          <h2 className="text-lg font-extrabold text-navy">{b.locationId.name}</h2>
          <p className="text-muted">{b.locationId.address}</p>
          <div className="my-3 rounded-xl bg-surface/80 p-3.5 space-y-1">
            <p className="font-semibold text-navy">{b.chargerId?.name} · connector {b.unit + 1}</p>
            <p className="text-muted">{dateTime(b.start)} to {dateTime(b.end)}</p>
            <p className="tabular-nums">Estimated <strong>{rupees(b.estimatedAmount)}</strong> ({b.estimatedKwh} kWh at {rupees(b.pricePerKwh)})</p>
          </div>
          {b.finalAmount != null && <p className="rounded-xl bg-primary-soft/70 px-3.5 py-2.5 text-base font-extrabold text-primary tabular-nums">To pay at location: {rupees(b.finalAmount)} for {b.energyKwh} kWh</p>}
          {b.reason && <p className="rounded-xl bg-red-50 px-3.5 py-2.5 font-medium text-danger">Reason: {b.reason}</p>}
          <div className="flex flex-wrap gap-2 pt-3">
            <Button asChild variant="secondary"><a href={directionsUrl(lat, lng)} target="_blank" rel="noreferrer">Directions</a></Button>
            {["pending", "confirmed"].includes(b.status!) && <ActionButton url={`/api/bookings/${b._id}`} body={{ action: "cancel" }} variant="danger" confirm="Cancel this booking?">Cancel booking</ActionButton>}
          </div>
        </Card>
        <div className="space-y-4">
          {qr && (
            <Card className="overflow-hidden border-navy/10 bg-navy-deep text-center text-white shadow-[0_24px_54px_-24px_rgba(4,11,20,0.5)]">
              <div className="inline-flex items-center gap-1.5 rounded-full border border-electric/30 bg-electric/10 px-3 py-1 text-xs font-bold uppercase tracking-wider text-electric">
                <QrCode aria-hidden className="size-3.5" /> Check-in Pass
              </div>
              <div className="mx-auto my-4 w-fit rounded-2xl bg-white p-3 shadow-lg">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={qr} alt={`QR code for ${b.checkInCode}`} width={190} height={190} className="mx-auto" />
              </div>
              <p className="text-3xl font-black tracking-[0.2em] text-electric">{b.checkInCode}</p>
              <p className="mt-1.5 text-xs text-white/65">Show this QR pass to staff when you arrive.</p>
            </Card>
          )}
          {b.status === "completed" && (review ? <Card className="text-sm font-medium">You rated this visit <strong className="text-primary">{review.rating} out of 5</strong>.</Card> : (
            <Card><h2 className="mb-3 font-extrabold text-navy">Rate your visit</h2>
              <ApiForm url="/api/reviews" extra={{ bookingId: String(b._id) }} submit="Submit review" fields={[
                { name: "rating", label: "Rating", type: "select", options: ["5", "4", "3", "2", "1"] }, { name: "comment", label: "Comment (optional)", type: "textarea" }]} />
            </Card>
          ))}
          <Card className="text-sm"><h2 className="mb-3 font-extrabold text-navy">History</h2>
            <div className="space-y-2 border-l-2 border-electric/50 pl-3.5">
              {b.history.map((h, i) => (
                <p key={i} className="capitalize">
                  <strong className="text-navy">{label(h.status!)}</strong> · <span className="text-muted">{dateTime(h.at!)} by {h.by}</span>
                </p>
              ))}
            </div>
          </Card>
        </div>
      </div>
    </>
  );
}
