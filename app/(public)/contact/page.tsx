import type { Metadata } from "next";
import { Mail, MapPin, MessageSquare, ShieldCheck } from "lucide-react";
import { ContactForm } from "@/components/forms/account-forms";
import { Card } from "@/components/ui/card";

export const metadata: Metadata = { title: "Contact" };

export default function Page() {
  return (
    <div>
      <section className="relative overflow-hidden bg-navy-deep px-4 py-16 text-center text-white sm:py-20">
        <div aria-hidden className="hero-grid pointer-events-none absolute inset-0 opacity-45" />
        <div className="relative mx-auto max-w-2xl space-y-4">
          <span className="inline-flex items-center gap-1.5 rounded-full border border-electric/30 bg-electric/10 px-3 py-1 text-xs font-bold uppercase tracking-wider text-electric">
            <MessageSquare aria-hidden className="size-3.5" /> Get in touch
          </span>
          <h1 className="text-4xl font-extrabold tracking-[-0.03em] sm:text-5xl">
            Contact <span className="text-gradient">our team</span>
          </h1>
          <p className="text-sm text-white/75 sm:text-base">
            Questions about partner onboarding, account access, or charging locations? Drop us a message.
          </p>
        </div>
      </section>

      <div className="mx-auto grid max-w-5xl gap-8 px-4 py-14 sm:px-6 lg:grid-cols-[0.9fr_1.1fr] lg:px-8">
        <div className="space-y-4">
          <div className="rounded-[22px] border border-line bg-white p-6 shadow-[0_12px_30px_-20px_rgba(7,19,33,0.16)]">
            <h2 className="text-lg font-extrabold text-navy">How can we help?</h2>
            <p className="mt-1.5 text-sm leading-relaxed text-muted">
              Send your inquiry using the form and our admin team will review and respond promptly.
            </p>
            <div className="mt-6 space-y-4 text-sm">
              <div className="flex items-start gap-3">
                <span className="grid size-10 shrink-0 place-items-center rounded-xl bg-primary-soft text-primary"><Mail className="size-4" /></span>
                <div>
                  <p className="font-bold text-navy">Driver &amp; Partner Support</p>
                  <p className="text-xs text-muted">Use this form for account help or feedback</p>
                </div>
              </div>
              <div className="flex items-start gap-3">
                <span className="grid size-10 shrink-0 place-items-center rounded-xl bg-primary-soft text-primary"><MapPin className="size-4" /></span>
                <div>
                  <p className="font-bold text-navy">Demo Network Hub</p>
                  <p className="text-xs text-muted">Bengaluru &amp; surrounding highway corridors</p>
                </div>
              </div>
              <div className="flex items-start gap-3">
                <span className="grid size-10 shrink-0 place-items-center rounded-xl bg-primary-soft text-primary"><ShieldCheck className="size-4" /></span>
                <div>
                  <p className="font-bold text-navy">Partner Verification</p>
                  <p className="text-xs text-muted">Fast-track review for commercial charging hosts</p>
                </div>
              </div>
            </div>
          </div>
        </div>

        <Card className="p-6 sm:p-8">
          <h2 className="mb-5 text-lg font-extrabold text-navy">Send a message</h2>
          <ContactForm />
        </Card>
      </div>
    </div>
  );
}
