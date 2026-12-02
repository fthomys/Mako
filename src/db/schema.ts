import { pgTable, integer, jsonb, text, timestamp, date, primaryKey } from "drizzle-orm/pg-core";
import type { SiteConfig } from "@/lib/types";

export const site = pgTable("site", {
  id: integer("id").primaryKey().default(1),
  config: jsonb("config").$type<SiteConfig>().notNull(),
  updatedAt: timestamp("updated_at", { withTimezone: true }).defaultNow().notNull(),
});

export const assets = pgTable("assets", {
  id: text("id").primaryKey(),
  mime: text("mime").notNull(),
  filename: text("filename"),
  width: integer("width"),
  height: integer("height"),
  createdAt: timestamp("created_at", { withTimezone: true }).defaultNow().notNull(),
});

export const settings = pgTable("settings", {
  id: integer("id").primaryKey().default(1),
  adminKeyHash: text("admin_key_hash"),
  sessionSecret: text("session_secret"),
  createdAt: timestamp("created_at", { withTimezone: true }).defaultNow().notNull(),
});

/**
 * Visit and click counts, one row per UTC day and target. A target is "page"
 * for page views or a block id for clicks. No IPs, user agents or cookies.
 */
export const statsDaily = pgTable(
  "stats_daily",
  {
    day: date("day").notNull(),
    target: text("target").notNull(),
    count: integer("count").notNull().default(0),
  },
  (t) => [primaryKey({ columns: [t.day, t.target] })],
);
