import "server-only";
import { lt, sql } from "drizzle-orm";
import { db } from "@/db";
import { statsDaily } from "@/db/schema";

export const PAGE_TARGET = "page";
const KEEP_DAYS = 400;

/** UTC calendar day, `offset` days from today. */
function utcDay(offset = 0): string {
  const d = new Date();
  d.setUTCDate(d.getUTCDate() + offset);
  return d.toISOString().slice(0, 10);
}

export async function recordHit(target: string): Promise<void> {
  await db
    .insert(statsDaily)
    .values({ day: utcDay(), target, count: 1 })
    .onConflictDoUpdate({
      target: [statsDaily.day, statsDaily.target],
      set: { count: sql`${statsDaily.count} + 1` },
    });
}

/** Drops counts older than about 13 months. Runs on server start. */
export async function pruneStats(): Promise<void> {
  await db.delete(statsDaily).where(lt(statsDaily.day, utcDay(-KEEP_DAYS)));
}
