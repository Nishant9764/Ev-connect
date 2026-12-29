import type { Metadata } from "next";

export const metadata: Metadata = { title: "Privacy policy" };

export default function Page() {
  return (
    <article className="mx-auto max-w-2xl space-y-4 p-4 py-10 leading-relaxed">
      <h1 className="text-3xl font-extrabold">Privacy policy</h1>
      <p><strong>Draft. This needs legal review before launch.</strong></p>
      <p>We collect your name, email, phone number, password (stored only as a one-way hash), vehicles, bookings and support messages to run the service. We set one essential cookie to keep you signed in.</p>
      <p>The map loads tiles from OpenStreetMap, and place searches and routes are sent to OpenStreetMap services. To ask for access to or deletion of your data, use the contact page.</p>
    </article>
  );
}
