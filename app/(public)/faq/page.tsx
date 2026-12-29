import type { Metadata } from "next";
import Link from "next/link";
import { HelpCircle, Plus } from "lucide-react";
import { Button } from "@/components/ui/button";

export const metadata: Metadata = { title: "FAQ" };

const faqs = [
  [
    "How do I pay?",
    "You pay directly at the charging location after your session completes. Online payment is not part of this demonstration version.",
  ],
  [
    "Is availability live?",
    "No. Availability comes from the status partners manually set on each charger and from existing confirmed bookings.",
  ],
  [
    "Who can list chargers?",
    "Businesses and property owners—such as hotels, cafes, malls, and parking operators—with proper EV charging equipment can list after admin verification.",
  ],
  [
    "I forgot my password.",
    "Send a message from the Contact page using your registered email. An administrator will help set a temporary password for your account.",
  ],
] as const;

export default function Page() {
  return (
    <div>
      <section className="relative overflow-hidden bg-navy-deep px-4 py-16 text-center text-white sm:py-20">
        <div aria-hidden className="hero-grid pointer-events-none absolute inset-0 opacity-45" />
        <div className="relative mx-auto max-w-2xl space-y-4">
          <span className="inline-flex items-center gap-1.5 rounded-full border border-electric/30 bg-electric/10 px-3 py-1 text-xs font-bold uppercase tracking-wider text-electric">
            <HelpCircle aria-hidden className="size-3.5" /> Help Center
          </span>
          <h1 className="text-4xl font-extrabold tracking-[-0.03em] sm:text-5xl">
            Frequently asked <span className="text-gradient">questions</span>
          </h1>
          <p className="text-sm text-white/72 sm:text-base">
            Quick answers about charging reservations, availability, verification, and partner onboarding.
          </p>
        </div>
      </section>

      <div className="mx-auto max-w-3xl space-y-3 px-4 py-14 sm:px-6">
        {faqs.map(([q, a], idx) => (
          <details
            key={q}
            open={idx === 0}
            className="ev-faq group rounded-[20px] border border-line bg-white px-6 py-5 shadow-[0_8px_24px_-18px_rgba(7,19,33,0.16)] transition-all duration-200"
          >
            <summary className="flex items-center justify-between gap-4 text-base font-extrabold text-navy">
              <span>{q}</span>
              <span className="ev-faq-plus grid size-8 shrink-0 place-items-center rounded-full bg-surface text-muted transition-transform duration-200">
                <Plus aria-hidden className="size-4" />
              </span>
            </summary>
            <p className="mt-3 pr-8 text-sm leading-relaxed text-muted">{a}</p>
          </details>
        ))}

        <div className="mt-8 flex flex-wrap items-center justify-between gap-4 rounded-[22px] border border-line bg-white p-6">
          <div>
            <h2 className="font-extrabold text-navy">Still have a question?</h2>
            <p className="text-sm text-muted">Our support team is happy to help drivers and partners.</p>
          </div>
          <Button asChild><Link href="/contact">Contact us</Link></Button>
        </div>
      </div>
    </div>
  );
}
