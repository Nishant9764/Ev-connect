const escape = (s: string) => s.replace(/[&<>"']/g, (c) => `&#${c.charCodeAt(0)};`);

function layout(title: string, paragraphs: string[], action?: { label: string; url: string }) {
  const text = [title, "", ...paragraphs, ...(action ? ["", `${action.label}: ${action.url}`] : [])].join("\n");
  const html = `<div style="background:#f6f8f7;padding:24px;font-family:Arial,sans-serif;color:#1d232b">
<div style="max-width:520px;margin:auto;background:#fff;border-radius:16px;overflow:hidden">
<div style="background:#0b1f3a;color:#2ee68a;padding:16px 24px;font-weight:bold">EV CONNECT</div>
<div style="padding:24px"><h1 style="font-size:20px">${escape(title)}</h1>
${paragraphs.map((p) => `<p style="line-height:1.5">${escape(p)}</p>`).join("")}
${action ? `<p><a href="${escape(action.url)}" style="display:inline-block;background:#0a7d4b;color:#fff;padding:12px 20px;border-radius:10px;text-decoration:none">${escape(action.label)}</a></p>` : ""}
</div></div></div>`;
  return { text, html };
}

export type Email = { subject: string; text: string; html: string };

export const verificationEmail = (name: string, url: string): Email => ({
  subject: "Verify your EV CONNECT email",
  ...layout("Confirm your email", [`Hi ${name},`, "Welcome to EV CONNECT. Confirm your email to activate your account. The link lasts 24 hours."], { label: "Verify email", url }),
});
export const welcomeEmail = (name: string, url: string): Email => ({
  subject: "Welcome to EV CONNECT",
  ...layout("Your account is ready", [`Hi ${name},`, "Your email is verified."], { label: "Log in", url }),
});
export const resetEmail = (name: string, url: string): Email => ({
  subject: "Reset your EV CONNECT password",
  ...layout("Reset your password", [`Hi ${name},`, "Use the link below within 1 hour. If you did not ask for this, ignore this email."], { label: "Reset password", url }),
});
export const existingAccountEmail = (name: string, url: string): Email => ({
  subject: "You already have an EV CONNECT account",
  ...layout("Account already exists", [`Hi ${name},`, "Someone tried to register with this email. If it was you, log in or reset your password."], { label: "Reset password", url }),
});
export const contactEmail = (name: string, from: string, message: string): Email => ({
  subject: `Contact form: ${name}`,
  ...layout("New contact message", [`From: ${name} <${from}>`, message]),
});
