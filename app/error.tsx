"use client";
import { AlertTriangle, RotateCcw } from "lucide-react";
import { Button } from "@/components/ui/button";

export default function ErrorPage({ reset }: { error: Error; reset: () => void }) {
  return (
    <main className="flex min-h-[70vh] flex-col items-center justify-center px-4 py-16 text-center">
      <div className="w-full max-w-md rounded-[24px] border border-line bg-white p-8 shadow-[0_20px_50px_-24px_rgba(7,19,33,0.18)]">
        <span className="mx-auto mb-4 grid size-14 place-items-center rounded-2xl bg-red-50 text-danger ring-1 ring-inset ring-red-600/20">
          <AlertTriangle aria-hidden className="size-6" />
        </span>
        <h1 className="text-xl font-extrabold tracking-tight text-navy">Something went wrong</h1>
        <p className="my-3 text-sm leading-relaxed text-muted">
          We could not load this page right now. Please try again.
        </p>
        <Button onClick={reset} className="mt-2">
          <RotateCcw aria-hidden className="size-4" /> Try again
        </Button>
      </div>
    </main>
  );
}
