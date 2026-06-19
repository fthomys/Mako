import { pgTable, integer, jsonb, text, timestamp } from "drizzle-orm/pg-core";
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
