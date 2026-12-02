import { z } from "zod";
import { BLOCK_ID, type SiteConfig } from "./types";

const blockId = z.string().regex(BLOCK_ID);

/** Fields every block shares: stable id, visibility and schedule. */
const base = {
  id: blockId.optional(),
  hidden: z.boolean().optional(),
  showFrom: z.string().max(40).optional(),
  showUntil: z.string().max(40).optional(),
};

const linkBlock = z.object({
  ...base,
  type: z.literal("link"),
  label: z.string(),
  url: z.string(),
  icon: z.string().optional(),
  description: z.string().optional(),
});
const iconRowBlock = z.object({
  ...base,
  type: z.literal("iconRow"),
  items: z.array(
    z.object({ id: blockId.optional(), icon: z.string(), url: z.string(), label: z.string().optional() }),
  ),
});
const headingBlock = z.object({
  ...base,
  type: z.literal("heading"),
  text: z.string(),
  level: z.union([z.literal(2), z.literal(3), z.literal(4)]).optional(),
});
const textBlock = z.object({ ...base, type: z.literal("text"), content: z.string() });
const dividerBlock = z.object({ ...base, type: z.literal("divider") });
const imageBlock = z.object({
  ...base,
  type: z.literal("image"),
  src: z.string(),
  alt: z.string(),
  href: z.string().optional(),
  width: z.number().optional(),
  height: z.number().optional(),
  caption: z.string().optional(),
});
const embedBlock = z.object({
  ...base,
  type: z.literal("embed"),
  provider: z.enum(["spotify", "youtube"]),
  url: z.string(),
  title: z.string().optional(),
});
const buttonBlock = z.object({
  ...base,
  type: z.literal("button"),
  label: z.string(),
  url: z.string(),
  variant: z.enum(["solid", "outline", "ghost"]).optional(),
  icon: z.string().optional(),
});

const contactBlock = z.object({
  ...base,
  type: z.literal("contact"),
  label: z.string().max(80).optional(),
  name: z.string().max(120),
  org: z.string().max(120).optional(),
  jobTitle: z.string().max(120).optional(),
  email: z.string().max(200).optional(),
  phone: z.string().max(60).optional(),
  website: z.string().max(300).optional(),
  note: z.string().max(500).optional(),
});

const block = z.discriminatedUnion("type", [
  linkBlock,
  contactBlock,
  iconRowBlock,
  headingBlock,
  textBlock,
  dividerBlock,
  imageBlock,
  embedBlock,
  buttonBlock,
]);

const section = z.object({
  title: z.string().optional(),
  layout: z.enum(["stack", "grid", "row"]).optional(),
  blocks: z.array(block),
});

const theme = z
  .object({
    preset: z.string().optional(),
    font: z.string().optional(),
    displayFont: z.string().optional(),
    accent: z.string().optional(),
    customCss: z.string().max(20000).optional(),
    colors: z
      .object({
        bg: z.string().optional(),
        bgElev: z.string().optional(),
        bgHover: z.string().optional(),
        fg: z.string().optional(),
        fgMuted: z.string().optional(),
        border: z.string().optional(),
        borderStrong: z.string().optional(),
        accent: z.string().optional(),
        accentFg: z.string().optional(),
        ring: z.string().optional(),
      })
      .optional(),
    background: z
      .object({
        kind: z.enum(["solid", "grid", "dots", "image"]).optional(),
        image: z.string().optional(),
        overlay: z.number().optional(),
      })
      .optional(),
    radius: z.number().optional(),
    brandColors: z.boolean().optional(),
  })
  .optional();

const seo = z
  .object({
    title: z.string().optional(),
    description: z.string().optional(),
    ogImage: z.string().optional(),
    url: z.string().optional(),
    keywords: z.array(z.string()).optional(),
  })
  .optional();

const profile = z.object({
  name: z.string(),
  avatar: z.string().optional(),
  bio: z.string().optional(),
  tagline: z.string().optional(),
});

const footer = z
  .object({
    credit: z.boolean().optional(),
    text: z.string().optional(),
    links: z.array(z.object({ label: z.string(), url: z.string() })).optional(),
  })
  .optional();

export const siteConfigSchema = z.object({
  profile,
  seo,
  theme,
  sections: z.array(section),
  footer,
  stats: z.object({ enabled: z.boolean().optional() }).optional(),
});

export type ParseResult =
  | { ok: true; config: SiteConfig }
  | { ok: false; error: string };

export function parseSiteConfig(input: unknown): ParseResult {
  const result = siteConfigSchema.safeParse(input);
  if (!result.success) {
    const error = result.error.issues
      .slice(0, 5)
      .map((i) => `${i.path.join(".") || "(root)"}: ${i.message}`)
      .join("; ");
    return { ok: false, error };
  }
  return { ok: true, config: result.data as SiteConfig };
}
