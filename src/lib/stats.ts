import "server-only";
import { gte, lt, sql } from "drizzle-orm";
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

export interface StatsSummary {
  days: number;
  views: number;
  daily: Array<{ day: string; views: number }>;
  /** Clicks per block or icon id over the range. */
  clicks: Record<string, number>;
}

export async function readStats(days: number): Promise<StatsSummary> {
  const from = utcDay(-(days - 1));
  const rows = await db
    .select({ day: statsDaily.day, target: statsDaily.target, count: statsDaily.count })
    .from(statsDaily)
    .where(gte(statsDaily.day, from));

  const perDay = new Map<string, number>();
  const clicks: Record<string, number> = {};
  let views = 0;
  for (const r of rows) {
    if (r.target === PAGE_TARGET) {
      views += r.count;
      perDay.set(r.day, (perDay.get(r.day) ?? 0) + r.count);
    } else {
      clicks[r.target] = (clicks[r.target] ?? 0) + r.count;
    }
  }

  const daily: StatsSummary["daily"] = [];
  for (let i = days - 1; i >= 0; i--) {
    const day = utcDay(-i);
    daily.push({ day, views: perDay.get(day) ?? 0 });
  }
  return { days, views, daily, clicks };
}

/** Drops counts older than about 13 months. Runs on server start. */
export async function pruneStats(): Promise<void> {
  await db.delete(statsDaily).where(lt(statsDaily.day, utcDay(-KEEP_DAYS)));
}
