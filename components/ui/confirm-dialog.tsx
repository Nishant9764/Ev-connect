"use client";
import { useState } from "react";
import * as Dialog from "@radix-ui/react-dialog";
import { Button } from "./button";

export function ConfirmDialog({ trigger, title, description, confirmLabel, onConfirm }: {
  trigger: React.ReactNode; title: string; description: string; confirmLabel: string;
  onConfirm: () => Promise<void>;
}) {
  const [open, setOpen] = useState(false);
  const [busy, setBusy] = useState(false);
  return (
    <Dialog.Root open={open} onOpenChange={(next) => !busy && setOpen(next)}>
      <Dialog.Trigger asChild>{trigger}</Dialog.Trigger>
      <Dialog.Portal>
        <Dialog.Overlay className="ev-dialog-overlay fixed inset-0 z-40 bg-navy-deep/70 backdrop-blur-sm" />
        <Dialog.Content className="ev-dialog-content fixed left-1/2 top-1/2 z-50 w-[calc(100%-2rem)] max-w-sm -translate-x-1/2 -translate-y-1/2 rounded-card border border-line bg-white p-6 text-ink shadow-[0_30px_80px_-20px_rgba(4,11,20,0.45)]">
          <Dialog.Title className="text-lg font-extrabold tracking-tight">{title}</Dialog.Title>
          <Dialog.Description className="mt-2 text-sm leading-relaxed text-muted">{description}</Dialog.Description>
          <div className="mt-6 flex justify-end gap-2.5">
            <Dialog.Close asChild><Button variant="secondary" disabled={busy}>Cancel</Button></Dialog.Close>
            <Button variant="danger" disabled={busy} onClick={async () => {
              setBusy(true);
              try { await onConfirm(); setOpen(false); } finally { setBusy(false); }
            }}>{busy ? "Please wait…" : confirmLabel}</Button>
          </div>
        </Dialog.Content>
      </Dialog.Portal>
    </Dialog.Root>
  );
}
