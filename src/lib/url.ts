export function linkAttrs(url: string): { target?: string; rel?: string } {
  if (/^https?:\/\//i.test(url)) {
    return { target: "_blank", rel: "noopener noreferrer" };
  }
  return {};
}

export function isExternal(url: string): boolean {
  return /^https?:\/\//i.test(url);
}

/** Only web, mail, phone and same-site links reach an href. Anything else (javascript:, data:) is dropped. */
export function safeHref(url: string | undefined): string | undefined {
  const u = (url ?? "").trim();
  if (!u) return undefined;
  if (/^(https?:|mailto:|tel:)/i.test(u)) return u;
  if (/^[/#?]/.test(u) && !u.startsWith("//")) return u;
  return undefined;
}

/** Turns what people paste ("github.com/me", "me@site.org") into a usable URL. */
export function normalizeUrl(input: string): string {
  const u = input.trim();
  if (!u) return "";
  if (/^[a-z][a-z0-9+.-]*:/i.test(u) || /^[/#?]/.test(u)) return u;
  if (/^[^\s@/]+@[^\s@/]+\.[a-z]{2,}$/i.test(u)) return `mailto:${u}`;
  if (/^\+?[\d\s()-]{6,}$/.test(u)) return `tel:${u.replace(/[\s()-]/g, "")}`;
  if (/^[^\s/]+\.[a-z]{2,}/i.test(u)) return `https://${u}`;
  return u;
}

/** Short readable form for list rows: "github.com/me" instead of the full URL. */
export function displayUrl(url: string): string {
  return url
    .trim()
    .replace(/^https?:\/\/(www\.)?/i, "")
    .replace(/^mailto:/i, "")
    .replace(/^tel:/i, "")
    .replace(/\/$/, "");
}

export function humanize(value: string): string {
  const cleaned = value.replace(/[-_]/g, " ").trim();
  return cleaned.charAt(0).toUpperCase() + cleaned.slice(1);
}

export const COMMON_ICONS = [
  "github", "gitlab", "x", "youtube", "spotify", "linkedin", "instagram",
  "discord", "telegram", "twitch", "tiktok", "reddit", "mastodon", "bluesky",
  "facebook", "threads", "cloudflare", "dribbble", "behance", "figma",
  "medium", "devdotto", "stackoverflow", "patreon", "kofi", "buymeacoffee",
  "paypal", "steam", "soundcloud", "bandcamp", "applemusic", "pinterest",
  "snapchat", "whatsapp", "signal", "substack",
  "mail", "globe", "rss", "link", "phone", "calendar", "download",
];

const HOST_ICON: Array<[RegExp, string]> = [
  [/github\.com/, "github"],
  [/gitlab\.com/, "gitlab"],
  [/(^|\.)x\.com|twitter\.com/, "x"],
  [/youtube\.com|youtu\.be/, "youtube"],
  [/spotify\.com/, "spotify"],
  [/linkedin\.com/, "linkedin"],
  [/instagram\.com/, "instagram"],
  [/discord\.(gg|com)/, "discord"],
  [/t\.me|telegram\.(org|me)/, "telegram"],
  [/twitch\.tv/, "twitch"],
  [/tiktok\.com/, "tiktok"],
  [/reddit\.com/, "reddit"],
  [/mastodon|mstdn|fosstodon|hachyderm/, "mastodon"],
  [/bsky\.app|bluesky/, "bluesky"],
  [/facebook\.com|fb\.com/, "facebook"],
  [/threads\.net/, "threads"],
  [/cloudflare\.com/, "cloudflare"],
  [/dribbble\.com/, "dribbble"],
  [/behance\.net/, "behance"],
  [/figma\.com/, "figma"],
  [/medium\.com/, "medium"],
  [/dev\.to/, "devdotto"],
  [/stackoverflow\.com/, "stackoverflow"],
  [/patreon\.com/, "patreon"],
  [/ko-fi\.com/, "kofi"],
  [/buymeacoffee\.com/, "buymeacoffee"],
  [/paypal\.(com|me)/, "paypal"],
  [/steamcommunity\.com|steampowered\.com/, "steam"],
  [/soundcloud\.com/, "soundcloud"],
  [/bandcamp\.com/, "bandcamp"],
  [/music\.apple\.com/, "applemusic"],
  [/pinterest\.com/, "pinterest"],
  [/snapchat\.com/, "snapchat"],
  [/wa\.me|whatsapp\.com/, "whatsapp"],
  [/signal\.(me|org)/, "signal"],
  [/substack\.com/, "substack"],
];

export function iconFromUrl(url: string): string | undefined {
  if (!url) return undefined;
  const u = url.trim().toLowerCase();
  if (u.startsWith("mailto:")) return "mail";
  if (u.startsWith("tel:")) return "phone";
  let host = u;
  try {
    host = new URL(u.includes("://") ? u : `https://${u}`).hostname;
  } catch {}
  for (const [re, slug] of HOST_ICON) {
    if (re.test(host)) return slug;
  }
  return undefined;
}
