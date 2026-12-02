export async function register() {
  if (process.env.NEXT_RUNTIME !== "nodejs") return;
  if (!process.env.DATABASE_URL) return;

  const [{ migrate }, { drizzle }, postgresMod] = await Promise.all([
    import("drizzle-orm/postgres-js/migrator"),
    import("drizzle-orm/postgres-js"),
    import("postgres"),
  ]);
  const postgres = postgresMod.default;

  const client = postgres(process.env.DATABASE_URL, { max: 1, onnotice: () => {} });
  try {
    await migrate(drizzle(client), { migrationsFolder: "drizzle" });
    console.info("[mako] migrations applied");
  } catch (err) {
    console.error("[mako] migration error:", err);
  } finally {
    await client.end();
  }

  await Promise.all([
    import("@/lib/auth")
      .then(({ ensureSecrets }) => ensureSecrets())
      .catch((err) => console.error("[mako] secret provisioning error:", err)),
    import("@/lib/stats")
      .then(({ pruneStats }) => pruneStats())
      .catch((err) => console.error("[mako] stats cleanup error:", err)),
  ]);
}
