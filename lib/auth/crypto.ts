import { createHash, createHmac, randomBytes } from "node:crypto";
import { hash, verify } from "@node-rs/argon2";
import { env } from "@/lib/env";

// @node-rs/argon2 defaults to Argon2id; parameters follow the OWASP minimum.
const options = { memoryCost: 19456, timeCost: 2, parallelism: 1 };

export const hashPassword = (password: string) => hash(password, options);
export const verifyPassword = (passwordHash: string, password: string) => verify(passwordHash, password);

export const newToken = () => randomBytes(32).toString("base64url");
export const hashToken = (token: string) => createHash("sha256").update(token).digest("hex");
/** Keyed hash so rate-limit keys do not store raw emails or IPs. */
export const keyed = (value: string) => createHmac("sha256", env().AUTH_SECRET).update(value).digest("hex");
