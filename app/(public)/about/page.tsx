import type { Metadata } from "next";

export const metadata: Metadata = { title: "About" };

export default function Page() {
  return (
    <article className="mx-auto max-w-2xl space-y-4 p-4 py-10 leading-relaxed">
      <h1 className="text-3xl font-extrabold">About</h1>
      <p>EV CONNECT is a marketplace for electric vehicle charging. Businesses with chargers can list them, and drivers can find and book them.</p>
      <p>This is a demonstration version. Listings marked (Demo) are sample data.</p>
    </article>
  );
}
