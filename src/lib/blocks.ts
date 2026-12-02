import { PROVIDER_LABEL, resolveEmbed } from "./embed";
import { humanize, safeHref } from "./url";
import type { Block, IconRowBlock, Section, SiteConfig } from "./types";

export const CONTACT_LABEL = "Save contact";

export function sectionsOf(config: Pick<SiteConfig, "sections">): Section[] {
  if (!Array.isArray(config.sections)) return [];
  return config.sections.filter((s): s is Section => Boolean(s) && Array.isArray(s.blocks));
}

/** Social icons that can appear: an icon name and a link that may reach an href. */
export function usableIconItems(block: IconRowBlock): IconRowBlock["items"] {
  return (block.items ?? []).filter((it) => it?.icon && safeHref(it.url));
}

/** What a social icon is called for screen readers: its own name, the service's name, or the icon name. */
export function iconItemLabel(item: IconRowBlock["items"][number], serviceTitle?: string): string {
  return item.label || serviceTitle || humanize(item.icon);
}

/**
 * Why a block would be left off the public page, or null if it renders.
 * The renderer and the editor share this so the editor can say what is missing.
 */
export function blockIssue(block: Block): string | null {
  switch (block.type) {
    case "link":
    case "button":
      if (!block.label?.trim()) return "Needs a title";
      if (!safeHref(block.url)) return block.url?.trim() ? "URL is not a web, mail or phone link" : "Needs a URL";
      return null;
    case "contact":
      if (!block.name?.trim()) return "Needs a name";
      if (!block.email?.trim() && !block.phone?.trim() && !block.website?.trim()) return "Needs an email, phone or website";
      return null;
    case "iconRow":
      return usableIconItems(block).length > 0 ? null : "Needs at least one icon with a URL";
    case "heading":
      return block.text?.trim() ? null : "Needs text";
    case "text":
      return block.content?.trim() ? null : "Needs text";
    case "image":
      return block.src?.trim() ? null : "Needs an image";
    case "embed":
      if (!block.url?.trim()) return "Needs a YouTube or Spotify link";
      return resolveEmbed(block) ? null : `Not a ${PROVIDER_LABEL[block.provider]} link Mako can embed`;
    case "divider":
      return null;
  }
}

/** Milliseconds for an ISO date-time, or null when it is empty or unreadable. */
export function parseTime(iso: string | undefined): number | null {
  if (!iso) return null;
  const t = Date.parse(iso);
  return Number.isNaN(t) ? null : t;
}

export type ScheduleState = "always" | "upcoming" | "live" | "ended";

/** Where a block is in its schedule at `now`. "always" means no schedule is set. */
export function scheduleState(block: Block, now: number = Date.now()): ScheduleState {
  const from = parseTime(block.showFrom);
  const until = parseTime(block.showUntil);
  if (from === null && until === null) return "always";
  if (from !== null && now < from) return "upcoming";
  if (until !== null && now >= until) return "ended";
  return "live";
}

export function isVisible(block: Block, now: number = Date.now()): boolean {
  if (block.hidden || blockIssue(block) !== null) return false;
  const state = scheduleState(block, now);
  return state === "always" || state === "live";
}

/**
 * Ids whose clicks are counted for a block: its own id for links, buttons,
 * contact cards and linked images, each social icon's id for an icon row.
 * The renderer, the click endpoint and the editor's counts all use this.
 */
export function clickIds(block: Block): string[] {
  switch (block.type) {
    case "iconRow":
      return usableIconItems(block).flatMap((it) => (it.id ? [it.id] : []));
    case "image":
      return block.id && safeHref(block.href) ? [block.id] : [];
    case "link":
    case "button":
    case "contact":
      return block.id ? [block.id] : [];
    default:
      return [];
  }
}

/** Ids a click may be counted for right now: those of the blocks on the page. */
export function trackableIds(config: SiteConfig, now: number = Date.now()): Set<string> {
  return new Set(
    sectionsOf(config)
      .flatMap((s) => s.blocks)
      .filter((b) => isVisible(b, now))
      .flatMap(clickIds),
  );
}

export function findBlock(config: SiteConfig, id: string): Block | null {
  for (const section of sectionsOf(config)) {
    for (const block of section.blocks) if (block.id === id) return block;
  }
  return null;
}
