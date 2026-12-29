"use client";
import Link from "next/link";
import { Building2, Car, Shield } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Checkbox, Input, Select } from "@/components/ui/field";
import { loginSchema, registerSchema } from "@/lib/validations/auth";
import { useApiForm } from "./use-api-form";
import { Feedback } from "./feedback";

const link = "font-semibold text-primary underline-offset-2 transition hover:text-primary-hover hover:underline";

export function LoginForm({ demo }: { demo?: string }) {
  const { form, submit, result, error, busy } = useApiForm(
    loginSchema, "/api/auth/login", "POST", { email: "", password: "", remember: false },
    (r) => window.location.assign(r.redirect!));
  return (
    <form onSubmit={submit} method="post" noValidate className="space-y-4">
      <Feedback result={result} />
      <Input label="Email" type="email" autoComplete="email" placeholder="you@example.com" error={error("email")} {...form.register("email")} />
      <Input label="Password" type="password" autoComplete="current-password" placeholder="Enter your password" error={error("password")} {...form.register("password")} />
      <div className="flex items-center justify-between gap-2">
        <Checkbox label="Remember me" {...form.register("remember")} />
        <Link href="/forgot-password" className={`text-xs sm:text-sm ${link}`}>Forgot password?</Link>
      </div>
      <Button className="min-h-12 w-full" disabled={busy}>{busy ? "Logging in…" : "Log in"}</Button>
      {/* EMAIL OFF (demo): resend-verification link
      {result?.code === "unverified" && <Link href="/verify-email">Resend verification email</Link>} */}
      {demo && (
        <div className="rounded-2xl border border-dashed border-primary/30 bg-primary-soft/45 p-3.5">
          <p className="mb-2.5 text-[11px] font-bold uppercase tracking-wider text-primary">Quick Demo Access</p>
          <div className="grid grid-cols-3 gap-2">
            {([
              ["Driver", "driver1", Car],
              ["Partner", "greenstay", Building2],
              ["Admin", "admin", Shield],
            ] as const).map(([name, user, Icon]) => (
              <button
                key={name}
                type="button"
                disabled={busy}
                onClick={() => {
                  form.setValue("email", `${user}@demo.evconnect.test`);
                  form.setValue("password", demo);
                  submit();
                }}
                className="flex cursor-pointer flex-col items-center gap-1 rounded-xl border border-line bg-white px-2 py-2.5 text-xs font-bold text-navy shadow-xs transition-all hover:-translate-y-0.5 hover:border-primary/45 hover:text-primary hover:shadow-sm disabled:opacity-60"
              >
                <Icon aria-hidden className="size-4 text-primary" />
                {name}
              </button>
            ))}
          </div>
        </div>
      )}
      <p className="pt-1 text-center text-sm text-muted">New to EV CONNECT? <Link href="/register" className={link}>Register</Link></p>
    </form>
  );
}

export function RegisterForm({ defaultType }: { defaultType: "user" | "partner" }) {
  const { form, submit, result, error, busy } = useApiForm(
    registerSchema, "/api/auth/register", "POST",
    { name: "", email: "", phone: "", password: "", confirmPassword: "", accountType: defaultType, acceptTerms: false },
    (r) => window.location.assign(r.redirect!));
  return (
    <form onSubmit={submit} method="post" noValidate className="space-y-4">
      <Feedback result={result} />
      <Select label="Account type" error={error("accountType")} {...form.register("accountType")}>
        <option value="user">EV driver</option>
        <option value="partner">Charging partner (business)</option>
      </Select>
      <Input label="Full name" autoComplete="name" placeholder="Your full name" error={error("name")} {...form.register("name")} />
      <Input label="Email" type="email" autoComplete="email" placeholder="you@example.com" error={error("email")} {...form.register("email")} />
      <Input label="Phone number" type="tel" autoComplete="tel" placeholder="+91 98765 43210" error={error("phone")} {...form.register("phone")} />
      <Input label="Password" type="password" autoComplete="new-password" hint="At least 10 characters with a letter and a number" error={error("password")} {...form.register("password")} />
      <Input label="Confirm password" type="password" autoComplete="new-password" error={error("confirmPassword")} {...form.register("confirmPassword")} />
      <Checkbox error={error("acceptTerms")} {...form.register("acceptTerms")}
        label={<>I accept the <Link href="/terms" className={link} target="_blank">terms</Link> and <Link href="/privacy" className={link} target="_blank">privacy policy</Link></>} />
      <Button className="min-h-12 w-full" disabled={busy}>{busy ? "Creating account…" : "Create account"}</Button>
      <p className="pt-1 text-center text-sm text-muted">Already registered? <Link href="/login" className={link}>Log in</Link></p>
    </form>
  );
}
