import "server-only";
import { randomBytes, createHash, timingSafeEqual } from "node:crypto";
import { writeFile, mkdir } from "node:fs/promises";
import { join } from "node:path";
import { cache } from "react";
import { cookies } from "next/headers";
import { SignJWT, jwtVerify } from "jose";
import { eq } from "drizzle-orm";
import { db } from "@/db";
import { settings } from "@/db/schema";

const COOKIE = "mako_session";
const MAX_AGE = 60 * 60 * 24 * 30;

function sha256(input: string): string {
  return createHash("sha256").update(input).digest("hex");
}

// The key hash and session secret are written once at startup (ensureSecrets),
// so after the first complete read they are kept for the life of the process.
// On globalThis, so every route bundle shares one copy (see lib/site.ts).
type Secrets = { adminKeyHash: string | null; sessionSecret: string | null };
const memo = globalThis as unknown as { __makoSecrets?: Secrets };

const getSettings = cache(async () => {
  if (memo.__makoSecrets) return memo.__makoSecrets;
  try {
    const row = (await db.select().from(settings).where(eq(settings.id, 1)).limit(1))[0];
    const read: Secrets = { adminKeyHash: row?.adminKeyHash ?? null, sessionSecret: row?.sessionSecret ?? null };
    if (read.adminKeyHash && read.sessionSecret) memo.__makoSecrets = read;
    return read;
  } catch {
    return null;
  }
});

async function adminKeyHash(): Promise<string | null> {
  if (process.env.MAKO_ADMIN_KEY) return sha256(process.env.MAKO_ADMIN_KEY.trim());
  return (await getSettings())?.adminKeyHash ?? null;
}

async function sessionSecret(): Promise<Uint8Array | null> {
  const raw = process.env.MAKO_SESSION_SECRET || (await getSettings())?.sessionSecret;
  return raw ? new TextEncoder().encode(raw) : null;
}

export async function ensureSecrets(): Promise<void> {
  const row =
    (await db.select().from(settings).where(eq(settings.id, 1)).limit(1))[0] ?? null;

  const update: { adminKeyHash?: string; sessionSecret?: string } = {};

  if (!process.env.MAKO_ADMIN_KEY && !row?.adminKeyHash) {
    const key = randomBytes(16).toString("hex");
    update.adminKeyHash = sha256(key);

    const dir = process.env.MAKO_DATA_DIR || "./data";
    let savedTo = "";
    try {
      await mkdir(dir, { recursive: true });
      const file = join(dir, "admin-key.txt");
      await writeFile(file, key + "\n", { mode: 0o600 });
      savedTo = ` (also saved to ${file})`;
    } catch {}
    console.info(
      `\n[mako] Generated admin key${savedTo}. Log in at /login with:\n\n        ${key}\n`,
    );
  }
  if (!process.env.MAKO_SESSION_SECRET && !row?.sessionSecret) {
    update.sessionSecret = randomBytes(32).toString("hex");
  }

  if (Object.keys(update).length === 0) return;
  await db
    .insert(settings)
    .values({ id: 1, ...update })
    .onConflictDoUpdate({ target: settings.id, set: update });
  delete memo.__makoSecrets;
}

export async function verifyKey(input: string): Promise<boolean> {
  const expected = await adminKeyHash();
  if (!expected) return false;
  const a = Buffer.from(sha256(input.trim()), "hex");
  const b = Buffer.from(expected, "hex");
  if (a.length !== b.length) return false;
  return timingSafeEqual(a, b);
}

export async function createSession(): Promise<void> {
  const secret = await sessionSecret();
  if (!secret) throw new Error("session secret unavailable");
  const token = await new SignJWT({ role: "admin" })
    .setProtectedHeader({ alg: "HS256" })
    .setIssuedAt()
    .setExpirationTime("30d")
    .sign(secret);

  const jar = await cookies();
  jar.set(COOKIE, token, {
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    path: "/",
    maxAge: MAX_AGE,
  });
}

export async function getSession(): Promise<{ role: string } | null> {
  const jar = await cookies();
  const token = jar.get(COOKIE)?.value;
  if (!token) return null;
  const secret = await sessionSecret();
  if (!secret) return null;
  try {
    const { payload } = await jwtVerify(token, secret);
    return { role: String(payload.role ?? "admin") };
  } catch {
    return null;
  }
}

export async function destroySession(): Promise<void> {
  const jar = await cookies();
  jar.delete(COOKIE);
}

export async function requireSession(): Promise<void> {
  if (!(await getSession())) throw new Error("unauthorized");
}
