import type { Metadata } from "next";
import { FileText } from "lucide-react";
import { Card } from "@/components/ui/card";

export const metadata: Metadata = { title: "Terms of use" };

export default function Page() {
  return (
    <div className="mx-auto max-w-3xl px-4 py-14 sm:px-6">
      <span className="inline-flex items-center gap-1.5 rounded-full bg-primary-soft px-3 py-1 text-xs font-bold uppercase tracking-wider text-primary">
        <FileText aria-hidden className="size-3.5" /> Legal
      </span>
      <h1 className="mt-3 mb-6 text-3xl font-extrabold tracking-[-0.03em] text-navy sm:text-4xl">Terms of use</h1>
      <Card className="space-y-4 leading-relaxed text-ink/90">
        <p className="rounded-control bg-amber-50 px-4 py-3 text-sm font-semibold text-warning ring-1 ring-inset ring-amber-600/20">
          Draft. This needs legal review before launch.
        </p>
        <p className="text-sm leading-relaxed sm:text-base">
          Provide accurate information, keep your password private, and do not misuse the service. We may suspend accounts that break these terms.
        </p>
        <p className="text-sm leading-relaxed sm:text-base">
          The service is in development and features may change.
        </p>
      </Card>
    </div>
  );
}
