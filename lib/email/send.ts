// EMAIL OFF (demo): Resend is switched off. The original code is kept below; restore it to turn email back on.
import type { Email } from "@/emails/templates";

export async function sendEmail(_to: string, _email: Email) {
  void _to; void _email;
}

// import { appendFile, mkdir } from "node:fs/promises";
// import { Resend } from "resend";
// import { env } from "@/lib/env";
// import type { Email } from "@/emails/templates";
//
// export async function sendEmail(to: string, email: Email) {
//   const { RESEND_API_KEY, EMAIL_FROM } = env();
//   if (RESEND_API_KEY && EMAIL_FROM) {
//     const { error } = await new Resend(RESEND_API_KEY).emails.send({ from: EMAIL_FROM, to, ...email });
//     if (error) console.error("[email] Resend rejected a message:", error.name, error.message);
//     return;
//   }
//   // The console fallback exposes account links, so a public deployment never uses it.
//   const local = ["localhost", "127.0.0.1"].includes(new URL(env().APP_URL).hostname);
//   if (process.env.NODE_ENV === "production" && !local) {
//     console.error("[email] Not sent: set RESEND_API_KEY and EMAIL_FROM.");
//     return;
//   }
//   console.log(`\n[dev email] to ${to}\n${email.subject}\n${email.text}\n`);
//   await mkdir(".dev-mail", { recursive: true });
//   await appendFile(".dev-mail/outbox.jsonl", JSON.stringify({ to, subject: email.subject, text: email.text }) + "\n");
// }
