"use client";
import { Button } from "@/components/ui/button";

export default function ErrorPage({ reset }: { error: Error; reset: () => void }) {
  return (
    <main className="mx-auto max-w-md p-10 text-center">
      <h1 className="text-xl font-bold">Something went wrong</h1>
      <p className="my-3 text-sm text-muted">We could not load this page. Please try again.</p>
      <Button onClick={reset}>Try again</Button>
    </main>
  );
}
