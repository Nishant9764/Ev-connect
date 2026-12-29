"use client";
import * as Dialog from "@radix-ui/react-dialog";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/field";
import { api } from "@/lib/api-client";

/** A button that calls the API, optionally asking for confirmation or one text value first. */
export function ActionButton({ url, method = "PATCH", body, children, variant = "secondary", confirm, ask, redirect }: {
  url: string; method?: "POST" | "PATCH" | "DELETE"; body?: Record<string, unknown>; children: string;
  variant?: "primary" | "secondary" | "danger"; confirm?: string;
  ask?: { name: string; label: string; numeric?: boolean; value?: string }; redirect?: string;
}) {
  const router = useRouter();
  const [open, setOpen] = useState(false);
  const [busy, setBusy] = useState(false);
  const [value, setValue] = useState(ask?.value ?? "");

  async function run() {
    setBusy(true);
    const extra = ask ? { [ask.name]: ask.numeric ? Number(value) : value } : {};
    const res = await api(url, method, method === "DELETE" ? undefined : { ...body, ...extra });
    setBusy(false);
    if (!res.ok) return void toast.error(res.error);
    setOpen(false);
    toast.success(res.message ?? "Done.", res.sticky ? { duration: Infinity, closeButton: true } : undefined);
    if (redirect) router.push(redirect);
    router.refresh();
  }

  if (!confirm && !ask) return <Button variant={variant} disabled={busy} onClick={run}>{busy ? "…" : children}</Button>;
  return (
    <Dialog.Root open={open} onOpenChange={(next) => !busy && setOpen(next)}>
      <Dialog.Trigger asChild><Button variant={variant}>{children}</Button></Dialog.Trigger>
      <Dialog.Portal>
        <Dialog.Overlay className="ev-dialog-overlay fixed inset-0 z-[1100] bg-navy-deep/70 backdrop-blur-sm" />
        <Dialog.Content className="ev-dialog-content fixed left-1/2 top-1/2 z-[1200] w-[calc(100%-2rem)] max-w-sm -translate-x-1/2 -translate-y-1/2 rounded-card border border-line bg-white p-6 text-ink shadow-[0_30px_80px_-20px_rgba(4,11,20,0.45)]">
          <Dialog.Title className="text-lg font-extrabold tracking-tight">{children}</Dialog.Title>
          <Dialog.Description className="mt-1 text-sm text-muted">{confirm ?? "Fill in the detail below."}</Dialog.Description>
          <form className="mt-4 space-y-4" onSubmit={(e) => { e.preventDefault(); run(); }}>
            {ask && <Input label={ask.label} required value={value} onChange={(e) => setValue(e.target.value)} type={ask.numeric ? "number" : "text"} step="any" />}
            <div className="flex justify-end gap-2">
              <Dialog.Close asChild><Button type="button" variant="secondary" disabled={busy}>Back</Button></Dialog.Close>
              <Button variant={variant === "danger" ? "danger" : "primary"} disabled={busy}>{busy ? "Please wait…" : "Confirm"}</Button>
            </div>
          </form>
        </Dialog.Content>
      </Dialog.Portal>
    </Dialog.Root>
  );
}
