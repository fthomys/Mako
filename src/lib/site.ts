import "server-only";
import { cache } from "react";
import { eq } from "drizzle-orm";
import { db } from "@/db";
import { site } from "@/db/schema";
import type { SiteConfig } from "./types";

export const EMPTY_CONFIG: SiteConfig = {
  profile: { name: "" },
  sections: [],
};

// The page only changes on publish, so it is read from Postgres once per
// process and replaced by saveSiteConfig. Failed reads are never cached.
// It lives on globalThis because Next.js evaluates this module once per route
// bundle; a module variable would leave /api/hit or /contact with a stale copy.
const memo = globalThis as unknown as { __makoPublished?: SiteConfig };

async function readConfig(): Promise<SiteConfig> {
  if (memo.__makoPublished) return memo.__makoPublished;
  try {
    const rows = await db.select().from(site).where(eq(site.id, 1)).limit(1);
    const config = rows[0]?.config ?? EMPTY_CONFIG;
    memo.__makoPublished = config;
    return config;
  } catch (err) {
    if (process.env.NEXT_PHASE !== "phase-production-build") {
      console.error("[mako] failed to read site config:", err);
    }
    return EMPTY_CONFIG;
  }
}

export const getSiteConfig = cache(readConfig);

export async function saveSiteConfig(config: SiteConfig): Promise<void> {
  await db
    .insert(site)
    .values({ id: 1, config, updatedAt: new Date() })
    .onConflictDoUpdate({ target: site.id, set: { config, updatedAt: new Date() } });
  memo.__makoPublished = config;
}

export function isEmpty(config: SiteConfig): boolean {
  return !config.profile?.name && (!config.sections || config.sections.length === 0);
}

export function siteUrlFromConfig(config: SiteConfig): string | undefined {
  const raw = config.seo?.url || process.env.NEXT_PUBLIC_SITE_URL || undefined;
  return raw ? raw.replace(/\/$/, "") : undefined;
}

export function envSiteUrl(): string | undefined {
  const raw = process.env.NEXT_PUBLIC_SITE_URL;
  return raw ? raw.replace(/\/$/, "") : undefined;
}

export function absoluteUrl(config: SiteConfig, path?: string): string | undefined {
  if (!path) return undefined;
  if (/^https?:\/\//i.test(path)) return path;
  const base = siteUrlFromConfig(config);
  if (!base) return path;
  return `${base}${path.startsWith("/") ? "" : "/"}${path}`;
}
