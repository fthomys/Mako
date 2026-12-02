"use server";

import { redirect } from "next/navigation";
import { destroySession, requireSession } from "@/lib/auth";
import { saveSiteConfig } from "@/lib/site";
import { parseSiteConfig } from "@/lib/validate";
import { resolveIconMap, searchIconCatalog, type IconData, type IconMatch } from "@/lib/icons";
import { COMMON_ICONS } from "@/lib/url";
import { readStats, type StatsSummary } from "@/lib/stats";
import { saveAsset } from "@/lib/assets";

export async function logout() {
  await requireSession();
  await destroySession();
  redirect("/login");
}

export async function saveConfig(
  input: unknown,
): Promise<{ ok: true } | { ok: false; error: string }> {
  await requireSession();
  const parsed = parseSiteConfig(input);
  if (!parsed.ok) return { ok: false, error: parsed.error };
  await saveSiteConfig(parsed.config);
  return { ok: true };
}

export async function resolveIcons(
  names: string[],
): Promise<Record<string, IconData | null>> {
  await requireSession();
  return resolveIconMap(Array.isArray(names) ? names.slice(0, 200) : []);
}

export async function uploadAsset(
  formData: FormData,
): Promise<{ ok: true; url: string } | { ok: false; error: string }> {
  await requireSession();
  const file = formData.get("file");
  if (!(file instanceof File)) return { ok: false, error: "No file provided" };
  const result = await saveAsset(file);
  return result.ok ? { ok: true, url: result.asset.url } : result;
}

export async function searchIcons(query: string): Promise<{ total: number; items: IconMatch[] }> {
  await requireSession();
  return searchIconCatalog(String(query ?? "").slice(0, 60), COMMON_ICONS, 60);
}

export async function getStats(days: number): Promise<StatsSummary> {
  await requireSession();
  return readStats(days === 7 || days === 90 ? days : 30);
}
