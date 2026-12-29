import type { Metadata } from "next";

export const metadata: Metadata = { title: "Terms of use" };

export default function Page() {
  return (
    <article className="mx-auto max-w-2xl space-y-4 p-4 py-10 leading-relaxed">
      <h1 className="text-3xl font-extrabold">Terms of use</h1>
      <p><strong>Draft. This needs legal review before launch.</strong></p>
      <p>Provide accurate information, keep your password private, and do not misuse the service. We may suspend accounts that break these terms.</p>
      <p>The service is in development and features may change.</p>
    </article>
  );
}
