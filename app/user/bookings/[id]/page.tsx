import { notFound } from "next/navigation";
import { isValidObjectId } from "mongoose";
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
      <div className="grid items-start gap-4 lg:grid-cols-2">
        <Card className="space-y-1 text-sm">
          <h2 className="text-base font-bold">{b.locationId.name}</h2><p className="text-muted">{b.locationId.address}</p>
          <p>{b.chargerId?.name} · connector {b.unit + 1}</p><p>{dateTime(b.start)} to {dateTime(b.end)}</p>
          <p>Estimated {rupees(b.estimatedAmount)} ({b.estimatedKwh} kWh at {rupees(b.pricePerKwh)})</p>
          {b.finalAmount != null && <p className="text-base font-bold">To pay at location: {rupees(b.finalAmount)} for {b.energyKwh} kWh</p>}
          {b.reason && <p className="text-danger">Reason: {b.reason}</p>}
          <div className="flex flex-wrap gap-2 pt-3">
            <Button asChild variant="secondary"><a href={directionsUrl(lat, lng)} target="_blank" rel="noreferrer">Directions</a></Button>
            {["pending", "confirmed"].includes(b.status!) && <ActionButton url={`/api/bookings/${b._id}`} body={{ action: "cancel" }} variant="danger" confirm="Cancel this booking?">Cancel booking</ActionButton>}
          </div>
        </Card>
        <div className="space-y-4">
          {qr && (
            <Card className="text-center">
              <h2 className="font-bold">Check-in code</h2>
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={qr} alt={`QR code for ${b.checkInCode}`} width={200} height={200} className="mx-auto" />
              <p className="text-2xl font-extrabold tracking-widest">{b.checkInCode}</p>
              <p className="text-xs text-muted">Show this to the staff when you arrive.</p>
            </Card>
          )}
          {b.status === "completed" && (review ? <Card className="text-sm">You rated this visit {review.rating} out of 5.</Card> : (
            <Card><h2 className="mb-3 font-bold">Rate your visit</h2>
              <ApiForm url="/api/reviews" extra={{ bookingId: String(b._id) }} submit="Submit review" fields={[
                { name: "rating", label: "Rating", type: "select", options: ["5", "4", "3", "2", "1"] }, { name: "comment", label: "Comment (optional)", type: "textarea" }]} />
            </Card>
          ))}
          <Card className="text-sm"><h2 className="mb-2 font-bold">History</h2>
            {b.history.map((h, i) => <p key={i} className="capitalize">{label(h.status!)} · <span className="text-muted">{dateTime(h.at!)} by {h.by}</span></p>)}
          </Card>
        </div>
      </div>
    </>
  );
}
