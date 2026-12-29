import type { Metadata } from "next";
import { Shield } from "lucide-react";
import { Card } from "@/components/ui/card";

export const metadata: Metadata = { title: "Privacy policy" };

export default function Page() {
  return (
    <div className="mx-auto max-w-3xl px-4 py-14 sm:px-6">
      <span className="inline-flex items-center gap-1.5 rounded-full bg-primary-soft px-3 py-1 text-xs font-bold uppercase tracking-wider text-primary">
        <Shield aria-hidden className="size-3.5" /> Legal
      </span>
      <h1 className="mt-3 mb-6 text-3xl font-extrabold tracking-[-0.03em] text-navy sm:text-4xl">Privacy policy</h1>
      <Card className="space-y-4 leading-relaxed text-ink/90">
        <p className="rounded-control bg-amber-50 px-4 py-3 text-sm font-semibold text-warning ring-1 ring-inset ring-amber-600/20">
          Draft. This needs legal review before launch.
        </p>
        <p className="text-sm leading-relaxed sm:text-base">
          We collect your name, email, phone number, password (stored only as a one-way hash), vehicles, bookings and support messages to run the service. We set one essential cookie to keep you signed in.
        </p>
        <p className="text-sm leading-relaxed sm:text-base">
          The map loads tiles from OpenStreetMap, and place searches and routes are sent to OpenStreetMap services. To ask for access to or deletion of your data, use the contact page.
        </p>
      </Card>
    </div>
  );
}
