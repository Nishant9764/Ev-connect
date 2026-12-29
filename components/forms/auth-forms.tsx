"use client";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import { Checkbox, Input, Select } from "@/components/ui/field";
import { loginSchema, registerSchema } from "@/lib/validations/auth";
import { useApiForm } from "./use-api-form";
import { Feedback } from "./feedback";

const link = "font-semibold text-primary underline-offset-2 hover:underline";

export function LoginForm({ demo }: { demo?: string }) {
  const { form, submit, result, error, busy } = useApiForm(
    loginSchema, "/api/auth/login", "POST", { email: "", password: "", remember: false },
    (r) => window.location.assign(r.redirect!));
  return (
    <form onSubmit={submit} method="post" noValidate className="space-y-4">
      <Feedback result={result} />
      <Input label="Email" type="email" autoComplete="email" error={error("email")} {...form.register("email")} />
      <Input label="Password" type="password" autoComplete="current-password" error={error("password")} {...form.register("password")} />
      <div className="flex items-center justify-between">
        <Checkbox label="Remember me" {...form.register("remember")} />
        <Link href="/forgot-password" className={`text-sm ${link}`}>Forgot password?</Link>
      </div>
      <Button className="w-full" disabled={busy}>{busy ? "Logging in…" : "Log in"}</Button>
      {/* EMAIL OFF (demo): resend-verification link
      {result?.code === "unverified" && <Link href="/verify-email">Resend verification email</Link>} */}
      {demo && (
        <div className="rounded-control border border-dashed border-line p-3">
          <p className="mb-2 text-xs font-semibold text-muted">Demo logins</p>
          <div className="grid grid-cols-3 gap-2">
            {([["Driver", "driver1"], ["Partner", "greenstay"], ["Admin", "admin"]] as const).map(([name, user]) => (
              <Button key={name} type="button" variant="secondary" disabled={busy} onClick={() => { form.setValue("email", `${user}@demo.evconnect.test`); form.setValue("password", demo); submit(); }}>{name}</Button>
            ))}
          </div>
        </div>
      )}
      <p className="text-center text-sm">New to EV CONNECT? <Link href="/register" className={link}>Register</Link></p>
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
      <Input label="Full name" autoComplete="name" error={error("name")} {...form.register("name")} />
      <Input label="Email" type="email" autoComplete="email" error={error("email")} {...form.register("email")} />
      <Input label="Phone number" type="tel" autoComplete="tel" error={error("phone")} {...form.register("phone")} />
      <Input label="Password" type="password" autoComplete="new-password" hint="At least 10 characters with a letter and a number" error={error("password")} {...form.register("password")} />
      <Input label="Confirm password" type="password" autoComplete="new-password" error={error("confirmPassword")} {...form.register("confirmPassword")} />
      <Checkbox error={error("acceptTerms")} {...form.register("acceptTerms")}
        label={<>I accept the <Link href="/terms" className={link} target="_blank">terms</Link> and <Link href="/privacy" className={link} target="_blank">privacy policy</Link></>} />
      <Button className="w-full" disabled={busy}>{busy ? "Creating account…" : "Create account"}</Button>
      <p className="text-center text-sm">Already registered? <Link href="/login" className={link}>Log in</Link></p>
    </form>
  );
}

// EMAIL OFF (demo): forms for resend, forgot, verify and reset
// export function EmailOnlyForm({ url, label }: { url: string; label: string }) {
//   const { form, submit, result, error, busy } = useApiForm(emailSchema, url, "POST", { email: "" });
//   return (
//     <form onSubmit={submit} method="post" noValidate className="space-y-4">
//       <Feedback result={result} />
//       <Input label="Email" type="email" autoComplete="email" error={error("email")} {...form.register("email")} />
//       <Button className="w-full" disabled={busy}>{busy ? "Sending…" : label}</Button>
//       <p className="text-center text-sm"><Link href="/login" className={link}>Back to log in</Link></p>
//     </form>
//   );
// }
//
// export function VerifyForm({ token }: { token: string }) {
//   const { submit, result, busy } = useApiForm(verifySchema, "/api/auth/verify-email", "POST", { token });
//   const done = result?.ok;
//   return (
//     <form onSubmit={submit} method="post" className="space-y-4">
//       <Feedback result={result} />
//       {done
//         ? <Button asChild className="w-full"><Link href="/login">Log in</Link></Button>
//         : <Button className="w-full" disabled={busy}>{busy ? "Verifying…" : "Verify my email"}</Button>}
//       {result && !result.ok && <p className="text-sm"><Link href="/verify-email" className={link}>Request a new link</Link></p>}
//     </form>
//   );
// }
//
// export function ResetForm({ token }: { token: string }) {
//   const [done, setDone] = useState(false);
//   const { form, submit, result, error, busy } = useApiForm(
//     resetSchema, "/api/auth/reset-password", "POST", { token, password: "", confirmPassword: "" }, () => setDone(true));
//   if (done) {
//     return (
//       <div className="space-y-4">
//         <Alert tone="success">{result?.message}</Alert>
//         <Button asChild className="w-full"><Link href="/login">Log in</Link></Button>
//       </div>
//     );
//   }
//   return (
//     <form onSubmit={submit} method="post" noValidate className="space-y-4">
//       <Feedback result={result} />
//       <Input label="New password" type="password" autoComplete="new-password" hint="At least 10 characters with a letter and a number" error={error("password")} {...form.register("password")} />
//       <Input label="Confirm new password" type="password" autoComplete="new-password" error={error("confirmPassword")} {...form.register("confirmPassword")} />
//       <Button className="w-full" disabled={busy}>{busy ? "Saving…" : "Set new password"}</Button>
//       {result?.code === "invalid_token" && <p className="text-sm"><Link href="/forgot-password" className={link}>Request a new link</Link></p>}
//     </form>
//   );
// }
