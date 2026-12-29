import type { Metadata } from "next";

export const metadata: Metadata = { title: "FAQ" };

export default function Page() {
  return (
    <article className="mx-auto max-w-2xl space-y-4 p-4 py-10 leading-relaxed">
      <h1 className="text-3xl font-extrabold">FAQ</h1>
      <h2 className="font-bold">How do I pay?</h2><p>At the charging location. Online payment is not part of this version.</p>
      <h2 className="font-bold">Is availability live?</h2><p>No. It comes from the status partners set and from existing bookings.</p>
      <h2 className="font-bold">Who can list chargers?</h2><p>Businesses and property owners with proper EV charging equipment, after verification.</p>
      <h2 className="font-bold">I forgot my password.</h2><p>Send a message from the Contact page. An admin will set a temporary password.</p>
    </article>
  );
}
