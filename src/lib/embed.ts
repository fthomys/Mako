import type { EmbedBlock } from "./types";

export const PROVIDER_LABEL: Record<EmbedBlock["provider"], string> = { youtube: "YouTube", spotify: "Spotify" };

export interface EmbedInfo {
  src: string;
  title: string;

  height?: number;

  aspectRatio?: string;
  allow: string;
}

function extractYouTubeId(url: string): string | null {
  try {
    const u = new URL(url);
    const host = u.hostname.replace(/^www\./, "");

    if (host === "youtu.be") {
      return u.pathname.slice(1).split("/")[0] || null;
    }
    if (host.endsWith("youtube.com") || host.endsWith("youtube-nocookie.com")) {
      if (u.searchParams.get("v")) return u.searchParams.get("v");
      const parts = u.pathname.split("/").filter(Boolean);

      if (parts.length >= 2 && ["embed", "shorts", "live", "v"].includes(parts[0])) {
        return parts[1];
      }
    }
    return null;
  } catch {
    return null;
  }
}

const SPOTIFY_TYPES = ["track", "album", "playlist", "artist", "episode", "show"];

function parseSpotify(url: string): { type: string; id: string } | null {
  try {
    const u = new URL(url);
    if (!u.hostname.replace(/^www\./, "").endsWith("spotify.com")) return null;
    const parts = u.pathname.split("/").filter(Boolean);

    const idx = parts.findIndex((p) => SPOTIFY_TYPES.includes(p));
    if (idx === -1 || !parts[idx + 1]) return null;
    return { type: parts[idx], id: parts[idx + 1].split("?")[0] };
  } catch {
    return null;
  }
}

export function resolveEmbed(block: EmbedBlock): EmbedInfo | null {
  if (block.provider === "youtube") {
    const id = extractYouTubeId(block.url);
    if (!id) return null;
    return {
      src: `https://www.youtube-nocookie.com/embed/${id}`,
      title: block.title ?? "YouTube video",
      aspectRatio: "16 / 9",
      allow:
        "accelerometer; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share",
    };
  }

  if (block.provider === "spotify") {
    const parsed = parseSpotify(block.url);
    if (!parsed) return null;

    const compact = parsed.type === "track" || parsed.type === "episode";
    return {
      src: `https://open.spotify.com/embed/${parsed.type}/${parsed.id}`,
      title: block.title ?? `Spotify ${parsed.type}`,
      height: compact ? 152 : 352,
      allow: "autoplay; clipboard-write; encrypted-media; fullscreen; picture-in-picture",
    };
  }

  return null;
}
