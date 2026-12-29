import type { Metadata } from "next";

export const metadata: Metadata = { title: "How it works" };

export default function Page() {
  return (
    <article className="mx-auto max-w-2xl space-y-4 p-4 py-10 leading-relaxed">
      <h1 className="text-3xl font-extrabold">How it works</h1>
      <h2 className="font-bold">Drivers</h2>
      <ol className="list-decimal pl-5"><li>Register and add your vehicle.</li><li>Find a station on the map or plan a trip.</li><li>Book a slot, show your check-in code and pay at the location.</li></ol>
      <h2 className="font-bold">Partners</h2>
      <ol className="list-decimal pl-5"><li>Register and submit your business for verification.</li><li>Add locations and chargers. An admin reviews each location.</li><li>Confirm bookings, check customers in and record energy delivered.</li></ol>
    </article>
  );
}
