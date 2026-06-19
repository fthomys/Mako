import { drizzle } from "drizzle-orm/postgres-js";
import postgres from "postgres";
import * as schema from "./schema";

const connectionString =
  process.env.DATABASE_URL || "postgres://postgres:postgres@localhost:5432/mako";

const globalForDb = globalThis as unknown as {
  __makoSql?: ReturnType<typeof postgres>;
};

export const sql =
  globalForDb.__makoSql ?? postgres(connectionString, { max: 10, onnotice: () => {} });

if (process.env.NODE_ENV !== "production") globalForDb.__makoSql = sql;

export const db = drizzle(sql, { schema });
