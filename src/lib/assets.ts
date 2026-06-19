import "server-only";
import { randomUUID } from "node:crypto";
import { writeFile, readFile, mkdir, unlink } from "node:fs/promises";
import { join } from "node:path";
import { eq } from "drizzle-orm";
import { db } from "@/db";
import { assets } from "@/db/schema";

const DATA_DIR = process.env.MAKO_DATA_DIR || "./data";
const UPLOAD_DIR = join(DATA_DIR, "uploads");
const MAX_BYTES = 8 * 1024 * 1024;
const ALLOWED_IMAGE = new Set([
  "image/png",
  "image/jpeg",
  "image/webp",
  "image/gif",
  "image/svg+xml",
  "image/avif",
]);

export interface SavedAsset {
  id: string;
  url: string;
}

export type SaveResult =
  | { ok: true; asset: SavedAsset }
  | { ok: false; error: string };

export async function saveAsset(file: File): Promise<SaveResult> {
  if (!file || typeof file.arrayBuffer !== "function") {
    return { ok: false, error: "No file provided" };
  }
  const name = file.name || "";
  if (!ALLOWED_IMAGE.has(file.type)) {
    return { ok: false, error: `Unsupported type: ${file.type || "unknown"}` };
  }

  const input = Buffer.from(await file.arrayBuffer());
  if (input.length > MAX_BYTES) {
    return { ok: false, error: "File too large (max 8 MB)" };
  }

  let out: Buffer = input;
  const mime = file.type;
  let width: number | undefined;
  let height: number | undefined;

  if (file.type !== "image/svg+xml" && file.type !== "image/gif") {
    try {
      const sharp = (await import("sharp")).default;
      const img = sharp(input, { failOn: "none" });
      const meta = await img.metadata();
      width = meta.width;
      height = meta.height;
      if ((meta.width ?? 0) > 2000) {
        out = await img.resize({ width: 2000, withoutEnlargement: true }).toBuffer();
        const m2 = await sharp(out).metadata();
        width = m2.width;
        height = m2.height;
      }
    } catch {}
  }

  const id = randomUUID();
  await mkdir(UPLOAD_DIR, { recursive: true });
  await writeFile(join(UPLOAD_DIR, id), out);
  await db.insert(assets).values({
    id,
    mime,
    filename: name || null,
    width: width ?? null,
    height: height ?? null,
  });

  return { ok: true, asset: { id, url: `/uploads/${id}` } };
}

const ID_RE = /^[a-f0-9-]{36}$/i;

export async function readAsset(id: string): Promise<{ data: Buffer; mime: string } | null> {
  if (!ID_RE.test(id)) return null;
  const rows = await db.select().from(assets).where(eq(assets.id, id)).limit(1);
  const row = rows[0];
  if (!row) return null;
  try {
    const data = await readFile(join(UPLOAD_DIR, id));
    return { data, mime: row.mime };
  } catch {
    return null;
  }
}

export async function deleteAsset(id: string): Promise<void> {
  if (!ID_RE.test(id)) return;
  await db.delete(assets).where(eq(assets.id, id));
  try {
    await unlink(join(UPLOAD_DIR, id));
  } catch {}
}
