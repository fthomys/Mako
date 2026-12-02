import * as simpleIcons from "simple-icons";

interface SimpleIcon {
  title: string;
  slug: string;
  hex: string;
  path: string;
}

export interface BrandIcon {
  path: string;

  hex: string;
  title: string;
}

export interface GenericIcon {
  paths: string[];
}

const GENERIC_ICONS: Record<string, GenericIcon> = {
  "arrow-up-right": { paths: ["M7 17 17 7", "M8 7h9v9"] },
  "arrow-right": { paths: ["M4 12h16", "M14 6l6 6-6 6"] },
  "chevron-right": { paths: ["M9 6l6 6-6 6"] },
  external: { paths: ["M14 4h6v6", "M20 4 11 13", "M18 14v4a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h4"] },
  link: { paths: ["M9 15l6-6", "M11 7l1-1a4 4 0 0 1 6 6l-1 1", "M13 17l-1 1a4 4 0 0 1-6-6l1-1"] },
  mail: { paths: ["M3 6h18v12H3z", "M3 7l9 6 9-6"] },
  globe: { paths: ["M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18z", "M3 12h18", "M12 3c3 3 3 15 0 18", "M12 3c-3 3-3 15 0 18"] },
  rss: { paths: ["M5 19a1 1 0 1 0 0 0.01z", "M5 12a7 7 0 0 1 7 7", "M5 5a14 14 0 0 1 14 14"] },
  download: { paths: ["M12 4v11", "M7 11l5 5 5-5", "M5 20h14"] },
  phone: { paths: ["M5 4h3l2 5-2 1a11 11 0 0 0 5 5l1-2 5 2v3a2 2 0 0 1-2 2A16 16 0 0 1 3 6a2 2 0 0 1 2-2z"] },
  "map-pin": { paths: ["M12 21s7-6.5 7-11a7 7 0 1 0-14 0c0 4.5 7 11 7 11z", "M12 8a2 2 0 1 0 0 4 2 2 0 0 0 0-4z"] },
  calendar: { paths: ["M4 6h16v15H4z", "M4 10h16", "M9 3v4", "M15 3v4"] },
  heart: { paths: ["M12 20s-7-4.5-7-10a4 4 0 0 1 7-2.5A4 4 0 0 1 19 10c0 5.5-7 10-7 10z"] },
  star: { paths: ["M12 3l2.7 5.7 6.3.9-4.5 4.4 1 6.2-5.5-3-5.5 3 1-6.2L3 9.6l6.3-.9z"] },
  music: { paths: ["M9 18V5l10-2v13", "M9 18a3 3 0 1 1-6 0 3 3 0 0 1 6 0z", "M19 16a3 3 0 1 1-6 0 3 3 0 0 1 6 0z"] },
  play: { paths: ["M7 4l12 8-12 8z"] },
  book: { paths: ["M5 4h11a2 2 0 0 1 2 2v14H7a2 2 0 0 1-2-2z", "M18 18H7a2 2 0 0 0-2 2"] },
  contact: {
    paths: [
      "M3 5h18v14H3z",
      "M11 10a2 2 0 1 1-4 0 2 2 0 0 1 4 0z",
      "M6 16c.6-1.6 1.7-2.4 3-2.4s2.4.8 3 2.4",
      "M14.5 10h4",
      "M14.5 13.5h3",
    ],
  },
};

const BRAND_ALIASES: Record<string, string> = {
  twitter: "x",
  twt: "x",
};

let slugMap: Map<string, SimpleIcon> | null = null;
let titleMap: Map<string, SimpleIcon> | null = null;

function normalize(value: string): string {
  return value.toLowerCase().replace(/[^a-z0-9]/g, "");
}

function buildMaps(): void {
  if (slugMap && titleMap) return;
  slugMap = new Map();
  titleMap = new Map();
  for (const value of Object.values(simpleIcons as Record<string, unknown>)) {
    if (
      value &&
      typeof value === "object" &&
      "slug" in value &&
      "path" in value &&
      "title" in value
    ) {
      const icon = value as SimpleIcon;
      slugMap.set(icon.slug, icon);
      titleMap.set(normalize(icon.title), icon);
    }
  }
}

export function getGenericIcon(name: string): GenericIcon | undefined {
  return GENERIC_ICONS[name.toLowerCase().trim()];
}

export function getBrandIcon(name: string): BrandIcon | undefined {
  buildMaps();
  const raw = name.trim();
  const aliased = BRAND_ALIASES[raw.toLowerCase()] ?? raw;

  const found =
    slugMap!.get(aliased) ??
    slugMap!.get(aliased.toLowerCase()) ??
    titleMap!.get(normalize(aliased));

  if (!found) return undefined;
  return { path: found.path, hex: found.hex, title: found.title };
}

export function hasIcon(name: string): boolean {
  return Boolean(getGenericIcon(name) || getBrandIcon(name));
}

export interface IconData {
  kind: "generic" | "brand";

  paths?: string[];

  path?: string;

  hex?: string;
  title?: string;
}

export function resolveIconData(name: string): IconData | null {
  if (!name) return null;
  const generic = getGenericIcon(name);
  if (generic) return { kind: "generic", paths: generic.paths };
  const brand = getBrandIcon(name);
  if (brand) return { kind: "brand", path: brand.path, hex: brand.hex, title: brand.title };
  return null;
}

export function resolveIconMap(names: string[]): Record<string, IconData | null> {
  const out: Record<string, IconData | null> = {};
  for (const name of names) {
    if (name && !(name in out)) out[name] = resolveIconData(name);
  }
  return out;
}

export interface IconMatch {
  name: string;
  title: string;
  data: IconData;
}

const GENERIC_TITLES: Record<string, string> = {
  "arrow-up-right": "Arrow up right",
  "arrow-right": "Arrow right",
  "chevron-right": "Chevron right",
  "map-pin": "Map pin",
};

interface CatalogEntry {
  name: string;
  title: string;
  key: string;
  titleKey: string;
  /** Lowercased words of the title, split once so searches don't redo it. */
  words: string[];
}

let catalog: { entries: CatalogEntry[]; byName: Map<string, CatalogEntry> } | null = null;

function buildCatalog() {
  if (catalog) return catalog;
  buildMaps();
  const entry = (name: string, title: string): CatalogEntry => ({
    name,
    title,
    key: normalize(name),
    titleKey: normalize(title),
    words: title.toLowerCase().split(/[^a-z0-9]+/).filter(Boolean),
  });
  const entries = [
    ...Object.keys(GENERIC_ICONS).map((name) => entry(name, GENERIC_TITLES[name] ?? name.charAt(0).toUpperCase() + name.slice(1))),
    ...[...slugMap!.values()].map((icon) => entry(icon.slug, icon.title)),
  ];
  catalog = { entries, byName: new Map(entries.map((e) => [e.name, e])) };
  return catalog;
}

/**
 * Searches the built-in glyphs and every simple-icons brand by name.
 * Best matches first: exact name, then names that start with the query,
 * then words that start with it, then anything containing it.
 */
export function searchIconCatalog(query: string, featured: string[], limit = 96): { total: number; items: IconMatch[] } {
  const { entries, byName } = buildCatalog();
  const q = normalize(query);
  const toMatch = (e: CatalogEntry): IconMatch | null => {
    const data = resolveIconData(e.name);
    return data ? { name: e.name, title: e.title, data } : null;
  };

  if (!q) {
    const items = featured
      .map((name) => byName.get(name))
      .filter((e): e is CatalogEntry => Boolean(e))
      .map(toMatch)
      .filter((m): m is IconMatch => m !== null);
    return { total: items.length, items };
  }

  const scored: Array<{ e: CatalogEntry; score: number }> = [];
  for (const e of entries) {
    let score = -1;
    if (e.key === q || e.titleKey === q) score = 0;
    else if (e.key.startsWith(q) || e.titleKey.startsWith(q)) score = 1;
    else if (e.words.some((w) => w.startsWith(q))) score = 2;
    else if (e.key.includes(q) || e.titleKey.includes(q)) score = 3;
    if (score >= 0) scored.push({ e, score });
  }
  scored.sort((a, b) => a.score - b.score || a.e.title.length - b.e.title.length || a.e.title.localeCompare(b.e.title));
  const items = scored
    .slice(0, limit)
    .map(({ e }) => toMatch(e))
    .filter((m): m is IconMatch => m !== null);
  return { total: scored.length, items };
}
