import type { Metadata } from "next";
import { ContactForm } from "@/components/forms/account-forms";
import { Card } from "@/components/ui/card";

export const metadata: Metadata = { title: "Contact" };

export default function Page() {
  return (
    <div className="mx-auto max-w-lg p-4 py-10">
      <h1 className="mb-6 text-3xl font-extrabold">Contact us</h1>
      <Card><ContactForm /></Card>
    </div>
  );
}
