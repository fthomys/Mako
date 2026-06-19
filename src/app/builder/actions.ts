"use server";

import { redirect } from "next/navigation";
import { destroySession, requireSession } from "@/lib/auth";
import { saveSiteConfig } from "@/lib/site";
import { parseSiteConfig } from "@/lib/validate";
import { resolveIconMap, type IconData } from "@/lib/icons";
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
