import { z } from "zod";

export const email = z.string().trim().toLowerCase().pipe(z.email("Enter a valid email address"));
export const password = z.string()
  .min(10, "Use at least 10 characters")
  .max(128, "Use at most 128 characters")
  .regex(/[A-Za-z]/, "Include a letter")
  .regex(/\d/, "Include a number");
export const name = z.string().trim().min(2, "Enter your full name").max(80, "Name is too long");
export const phone = z.string().trim().regex(/^\+?[0-9][0-9 -]{7,16}$/, "Enter a valid phone number");
const token = z.string().min(20, "Invalid link").max(200, "Invalid link");
const match = { message: "Passwords do not match", path: ["confirmPassword"] };

export const registerSchema = z.strictObject({
  name, email, phone, password,
  confirmPassword: z.string(),
  accountType: z.enum(["user", "partner"], "Choose an account type"),
  acceptTerms: z.boolean().refine((v) => v, "Accept the terms to continue"),
}).refine((v) => v.password === v.confirmPassword, match);

export const loginSchema = z.strictObject({
  email, password: z.string().min(1, "Enter your password").max(128), remember: z.boolean(),
});
export const emailSchema = z.strictObject({ email });
export const verifySchema = z.strictObject({ token });
export const resetSchema = z.strictObject({ token, password, confirmPassword: z.string() })
  .refine((v) => v.password === v.confirmPassword, match);
export const profileSchema = z.strictObject({ name, phone });
export const changePasswordSchema = z.strictObject({
  currentPassword: z.string().min(1, "Enter your current password").max(128), password, confirmPassword: z.string(),
}).refine((v) => v.password === v.confirmPassword, match);
export const contactSchema = z.strictObject({
  name, email, message: z.string().trim().min(10, "Write at least 10 characters").max(2000, "Message is too long"),
});
