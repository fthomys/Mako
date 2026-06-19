import type { SiteConfig, Section, Block, SectionLayout } from "@/lib/types";

export type EditBlock = Block & { _id: string };

export interface EditSection {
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
  sections: EditSection[];
}

let counter = 0;
export function uid(): string {
  counter += 1;
  return `u${Date.now().toString(36)}-${counter}`;
}

export function withIds(config: SiteConfig): EditConfig {
  return {
    profile: config.profile ?? { name: "" },
    seo: config.seo,
    theme: config.theme,
    footer: config.footer,
    sections: (config.sections ?? []).map((s) => ({
      _id: uid(),
      title: s.title,
      layout: s.layout,
      blocks: (s.blocks ?? []).map((b) => ({ ...(b as Block), _id: uid() })),
    })),
  };
}

export function stripIds(edit: EditConfig): SiteConfig {
  return {
    profile: edit.profile,
    seo: edit.seo,
    theme: edit.theme,
    footer: edit.footer,
    sections: edit.sections.map((s) => ({
      title: s.title,
      layout: s.layout,
      blocks: s.blocks.map((b) => {
        const copy = { ...b } as Partial<EditBlock>;
        delete copy._id;
        return copy as Block;
      }),
    })),
  };
}

export function collectIconNames(config: EditConfig | SiteConfig): string[] {
  const names = new Set<string>();
  for (const s of config.sections) {
    for (const b of s.blocks) {
      if (b.type === "link" && b.icon) names.add(b.icon);
      if (b.type === "button" && b.icon) names.add(b.icon);
      if (b.type === "iconRow") for (const it of b.items ?? []) if (it.icon) names.add(it.icon);
    }
  }
  return [...names];
}

export const BLOCK_TYPES: Array<{ type: Block["type"]; label: string }> = [
  { type: "link", label: "Link" },
  { type: "button", label: "Button" },
  { type: "iconRow", label: "Icon row" },
  { type: "heading", label: "Heading" },
  { type: "text", label: "Text" },
  { type: "image", label: "Image" },
  { type: "embed", label: "Embed" },
  { type: "divider", label: "Divider" },
];

export function newBlock(type: Block["type"]): EditBlock {
  const _id = uid();
  switch (type) {
    case "link":
      return { _id, type: "link", label: "New link", url: "https://" };
    case "button":
      return { _id, type: "button", label: "Button", url: "https://", variant: "solid" };
    case "iconRow":
      return { _id, type: "iconRow", items: [{ icon: "github", url: "https://" }] };
    case "heading":
      return { _id, type: "heading", text: "Heading", level: 2 };
    case "text":
      return { _id, type: "text", content: "Some text." };
    case "image":
      return { _id, type: "image", src: "", alt: "" };
    case "embed":
      return { _id, type: "embed", provider: "youtube", url: "" };
    case "divider":
    default:
      return { _id, type: "divider" };
  }
}

export function newSection(): EditSection {
  return { _id: uid(), title: "Section", layout: "stack", blocks: [] };
}

export type Selection =
  | { kind: "profile" }
  | { kind: "theme" }
  | { kind: "footer" }
  | { kind: "seo" }
  | { kind: "section"; si: number }
  | { kind: "block"; si: number; bi: number }
  | null;

export interface BuilderApi {
  select: (sel: Selection) => void;
  patchProfile: (patch: Record<string, unknown>) => void;
  patchSeo: (patch: Record<string, unknown>) => void;
  patchTheme: (patch: Record<string, unknown>) => void;
  patchBackground: (patch: Record<string, unknown>) => void;
  patchFooter: (patch: Record<string, unknown>) => void;
  patchSection: (si: number, patch: Partial<EditSection>) => void;
  patchBlock: (si: number, bi: number, patch: Record<string, unknown>) => void;
  addSection: () => void;
  removeSection: (si: number) => void;
  addBlock: (si: number, type: Block["type"]) => void;
  removeBlock: (si: number, bi: number) => void;
  moveSection: (from: number, to: number) => void;
  moveBlock: (si: number, from: number, to: number) => void;
}
