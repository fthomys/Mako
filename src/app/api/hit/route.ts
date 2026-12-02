import { getSession } from "@/lib/auth";
import { getSiteConfig } from "@/lib/site";
import { trackableIds } from "@/lib/blocks";
import { PAGE_TARGET, recordHit } from "@/lib/stats";

export const dynamic = "force-dynamic";

// Link-preview fetchers, crawlers and scripts don't count as visitors.
const NOT_A_VISITOR = /bot|crawl|spider|slurp|facebookexternalhit|embedly|preview|headless|lighthouse|curl|wget|python|java\//i;

const done = () => new Response(null, { status: 204 });

/**
 * Receives the page's view and click beacons. Always answers 204 so the
 * response says nothing about what was counted.
 */
export async function POST(request: Request) {
  const site = request.headers.get("sec-fetch-site");
  if (site && site !== "same-origin") return done();
  if (NOT_A_VISITOR.test(request.headers.get("user-agent") ?? "")) return done();

  const raw = await request.text();
  if (raw.length > 256) return done();
  let body: { t?: unknown; id?: unknown };
  try {
    body = JSON.parse(raw);
  } catch {
    return done();
  }

  // The owner previewing their own page is not a visitor.
  if (await getSession()) return done();

  const config = await getSiteConfig();
  if (config.stats?.enabled === false) return done();

  try {
    if (body.t === "view") {
      await recordHit(PAGE_TARGET);
    } else if (body.t === "click" && typeof body.id === "string" && trackableIds(config).has(body.id)) {
      await recordHit(body.id);
    }
  } catch (err) {
    console.error("[mako] could not record a hit:", err);
  }
  return done();
}
