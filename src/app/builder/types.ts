import { BLOCK_ID, type SiteConfig, type Block, type SectionLayout } from "@/lib/types";
import { CONTACT_LABEL } from "@/lib/blocks";
import { PROVIDER_LABEL } from "@/lib/embed";
import { plural } from "@/lib/format";
import { displayUrl } from "@/lib/url";

/** A block in the editor always has its id; saved pages from before ids get one on load. */
export type EditBlock = Block & { id: string };
export type BlockType = Block["type"];

export interface EditSection {
  /** Editor-only key for lists and drag and drop. Not saved. */
  _id: string;
  title?: string;
  layout?: SectionLayout;
  blocks: EditBlock[];
}

export interface EditConfig {
  profile: SiteConfig["profile"];
  seo?: SiteConfig["seo"];
  theme?: SiteConfig["theme"];
  footer?: SiteConfig["footer"];
  stats?: SiteConfig["stats"];
  sections: EditSection[];
}

/**
 * Random 12-character id. Block ids are saved with the page (stats and contact
 * cards use them); section ids only live in the editor.
 * getRandomValues works on plain-http LAN installs, unlike randomUUID.
 */
export function uid(): string {
  const bytes = crypto.getRandomValues(new Uint8Array(6));
  return Array.from(bytes, (b) => b.toString(16).padStart(2, "0")).join("");
}

/** Gives every block and social icon a unique id, keeping the ones it already has. */
export function withIds(config: SiteConfig): EditConfig {
  const seen = new Set<string>();
  const keep = (id: string | undefined) => {
    const next = id && BLOCK_ID.test(id) && !seen.has(id) ? id : uid();
    seen.add(next);
    return next;
  };
  return {
    profile: config.profile ?? { name: "" },
    seo: config.seo,
    theme: config.theme,
    footer: config.footer,
    stats: config.stats,
    sections: (config.sections ?? []).map((s) => ({
      _id: uid(),
      title: s.title,
      layout: s.layout,
      blocks: (s.blocks ?? []).map((b): EditBlock => {
        const block = { ...b, id: keep(b.id) };
        if (block.type === "iconRow") block.items = (block.items ?? []).map((it) => ({ ...it, id: keep(it.id) }));
        return block;
      }),
    })),
  };
}

export function stripIds(edit: EditConfig): SiteConfig {
  return {
    profile: edit.profile,
    seo: edit.seo,
    theme: edit.theme,
    footer: edit.footer,
    stats: edit.stats,
    sections: edit.sections.map(({ _id: _key, ...section }) => section),
  };
}

export function sectionLabel(section: Pick<EditSection, "title">, index: number): string {
  return section.title?.trim() || `Section ${index + 1}`;
}

export function collectIconNames(config: EditConfig | SiteConfig): string[] {
  const names = new Set<string>();
  for (const s of config.sections) {
    for (const b of s.blocks) {
      if ((b.type === "link" || b.type === "button") && b.icon) names.add(b.icon);
      if (b.type === "iconRow") for (const it of b.items ?? []) if (it.icon) names.add(it.icon);
    }
  }
  return [...names];
}

export const BLOCK_TYPES: Array<{ type: BlockType; label: string }> = [
  { type: "link", label: "Link" },
  { type: "heading", label: "Header" },
  { type: "text", label: "Text" },
  { type: "button", label: "Button" },
  { type: "iconRow", label: "Social icons" },
  { type: "image", label: "Image" },
  { type: "embed", label: "YouTube or Spotify" },
  { type: "contact", label: "Contact card" },
  { type: "divider", label: "Divider" },
];

export const TYPE_LABEL = Object.fromEntries(BLOCK_TYPES.map((t) => [t.type, t.label])) as Record<BlockType, string>;

export function newBlock(type: BlockType): EditBlock {
  const id = uid();
  switch (type) {
    case "link":
      return { id, type, label: "", url: "" };
    case "button":
      return { id, type, label: "", url: "", variant: "solid" };
    case "iconRow":
      return { id, type, items: [{ id: uid(), icon: "", url: "" }] };
    case "contact":
      return { id, type, name: "" };
    case "heading":
      return { id, type, text: "", level: 2 };
    case "text":
      return { id, type, content: "" };
    case "image":
      return { id, type, src: "", alt: "" };
    case "embed":
      return { id, type, provider: "youtube", url: "" };
    case "divider":
      return { id, type };
  }
}

export function newSection(title = ""): EditSection {
  return { _id: uid(), title, layout: "stack", blocks: [] };
}

/** The main line of a block's row in the editor list. */
export function blockTitle(block: Block): string {
  switch (block.type) {
    case "link":
    case "button":
      return block.label?.trim() || "Untitled";
    case "heading":
      return block.text?.trim() || "Empty header";
    case "text":
      return block.content?.trim().split("\n")[0] || "Empty text";
    case "iconRow": {
      const n = (block.items ?? []).filter((i) => i.icon).length;
      return `${n} ${plural(n, "icon")}`;
    }
    case "image":
      return block.caption?.trim() || block.alt?.trim() || "Image";
    case "embed":
      return block.title?.trim() || PROVIDER_LABEL[block.provider];
    case "contact":
      return block.label?.trim() || CONTACT_LABEL;
    case "divider":
      return "Divider";
  }
}

/** The small second line: what kind of block, and where it points. */
export function blockMeta(block: Block): string {
  const kind = TYPE_LABEL[block.type];
  switch (block.type) {
    case "link":
    case "button":
    case "embed":
      return block.url ? `${kind} · ${displayUrl(block.url)}` : kind;
    case "iconRow":
      return `${kind} · ${(block.items ?? []).map((i) => i.icon).filter(Boolean).join(", ") || "none yet"}`;
    case "contact":
      return block.name?.trim() ? `${kind} · ${block.name.trim()}` : kind;
    default:
      return kind;
  }
}
