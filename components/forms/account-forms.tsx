"use client";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Input, Textarea } from "@/components/ui/field";
import { changePasswordSchema, contactSchema, profileSchema } from "@/lib/validations/auth";
import { useApiForm } from "./use-api-form";
import { Feedback } from "./feedback";

export function ProfileForm({ name, phone, email }: { name: string; phone: string; email: string }) {
  const router = useRouter();
  const { form, submit, result, error, busy } = useApiForm(
    profileSchema, "/api/users/me", "PATCH", { name, phone },
    (r) => { toast.success(r.message); router.refresh(); });
  return (
    <Card>
      <h2 className="mb-4 font-bold">Personal details</h2>
      <form onSubmit={submit} method="post" noValidate className="space-y-4">
        <Feedback result={result?.ok ? undefined : result} />
        <Input label="Email" value={email} readOnly disabled hint="Email cannot be changed yet" />
        <Input label="Full name" error={error("name")} {...form.register("name")} />
        <Input label="Phone number" type="tel" error={error("phone")} {...form.register("phone")} />
        <Button disabled={busy}>{busy ? "Saving…" : "Save changes"}</Button>
      </form>
    </Card>
  );
}

export function PasswordForm() {
  const { form, submit, result, error, busy } = useApiForm(
    changePasswordSchema, "/api/users/me/password", "POST",
    { currentPassword: "", password: "", confirmPassword: "" },
    (r, reset) => { toast.success(r.message); reset(); });
  return (
    <Card>
      <h2 className="mb-4 font-bold">Change password</h2>
      <form onSubmit={submit} method="post" noValidate className="space-y-4">
        <Feedback result={result?.ok ? undefined : result} />
        <Input label="Current password" type="password" autoComplete="current-password" error={error("currentPassword")} {...form.register("currentPassword")} />
        <Input label="New password" type="password" autoComplete="new-password" error={error("password")} {...form.register("password")} />
        <Input label="Confirm new password" type="password" autoComplete="new-password" error={error("confirmPassword")} {...form.register("confirmPassword")} />
        <Button disabled={busy}>{busy ? "Updating…" : "Update password"}</Button>
      </form>
    </Card>
  );
}

export function ContactForm() {
  const { form, submit, result, error, busy } = useApiForm(
    contactSchema, "/api/contact", "POST", { name: "", email: "", message: "" }, (_r, reset) => reset());
  return (
    <form onSubmit={submit} method="post" noValidate className="space-y-4">
      <Feedback result={result} />
      <Input label="Your name" autoComplete="name" error={error("name")} {...form.register("name")} />
      <Input label="Email" type="email" autoComplete="email" error={error("email")} {...form.register("email")} />
      <Textarea label="Message" error={error("message")} {...form.register("message")} />
      <Button disabled={busy}>{busy ? "Sending…" : "Send message"}</Button>
    </form>
  );
}
