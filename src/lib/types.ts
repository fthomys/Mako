export type ThemePreset =
  | "midnight"
  | "paper"
  | "terminal"
  | "mono"
  | "noir"
  | "sandstone"
  | "ember"
  | "moss"
  | "custom";

export type FontName =
  | "Monaspace Krypton"
  | "Monaspace Xenon"
  | "IBM Plex Mono"
  | "Montserrat";

export type BackgroundKind = "solid" | "grid" | "dots" | "image";

export interface BackgroundConfig {
  kind?: BackgroundKind;

  image?: string;

  overlay?: number;
}

export interface ColorOverrides {
  bg?: string;
  bgElev?: string;
  bgHover?: string;
  fg?: string;
  fgMuted?: string;
  border?: string;
  borderStrong?: string;
  accent?: string;
  accentFg?: string;
  ring?: string;
}

export interface ThemeConfig {
  preset?: ThemePreset;

  font?: FontName;

  displayFont?: FontName;

  accent?: string;

  colors?: ColorOverrides;

  customCss?: string;

  background?: BackgroundConfig;

  radius?: number;

  brandColors?: boolean;
}

export interface SeoConfig {
  title?: string;

  description?: string;

  ogImage?: string;

  url?: string;

  keywords?: string[];
}

export interface ProfileConfig {
  name: string;

  avatar?: string;

  bio?: string;

  tagline?: string;
}

/** Format of block and social icon ids, checked when saving and when serving a contact card. */
export const BLOCK_ID = /^[a-z0-9]{6,32}$/;

export interface BlockBase {
  /** Stable id: click stats and the contact card download are keyed by it. */
  id?: string;
  /** Kept in the editor but left off the public page. */
  hidden?: boolean;
  /** ISO date-time. The block appears on the page from this moment on. */
  showFrom?: string;
  /** ISO date-time. The block leaves the page at this moment. */
  showUntil?: string;
}

export interface LinkBlock extends BlockBase {
  type: "link";
  label: string;
  url: string;

  icon?: string;

  description?: string;
}

export interface IconRowBlock extends BlockBase {
  type: "iconRow";
  items: Array<{
    id?: string;
    icon: string;
    url: string;

    label?: string;
  }>;
}

export interface HeadingBlock extends BlockBase {
  type: "heading";
  text: string;

  level?: 2 | 3 | 4;
}

export interface TextBlock extends BlockBase {
  type: "text";

  content: string;
}

export interface DividerBlock extends BlockBase {
  type: "divider";
}

export interface ImageBlock extends BlockBase {
  type: "image";
  src: string;

  alt: string;

  href?: string;

  width?: number;
  height?: number;

  caption?: string;
}

export interface EmbedBlock extends BlockBase {
  type: "embed";
  provider: "spotify" | "youtube";

  url: string;

  title?: string;
}

export interface ButtonBlock extends BlockBase {
  type: "button";
  label: string;
  url: string;

  variant?: "solid" | "outline" | "ghost";
  icon?: string;
}

/** "Save contact" link that downloads a vCard for the visitor's address book. */
export interface ContactBlock extends BlockBase {
  type: "contact";
  /** Text on the page. Defaults to "Save contact". */
  label?: string;
  name: string;
  org?: string;
  jobTitle?: string;
  email?: string;
  phone?: string;
  website?: string;
  note?: string;
}

export type Block =
  | LinkBlock
  | ContactBlock
  | IconRowBlock
  | HeadingBlock
  | TextBlock
  | DividerBlock
  | ImageBlock
  | EmbedBlock
  | ButtonBlock;

export type SectionLayout = "stack" | "grid" | "row";

export interface Section {
  title?: string;

  layout?: SectionLayout;
  blocks: Block[];
}

export interface FooterConfig {
  credit?: boolean;

  text?: string;
  links?: Array<{ label: string; url: string }>;
}

export interface StatsConfig {
  /** Count page views and clicks. On unless set to false. */
  enabled?: boolean;
}

export interface SiteConfig {
  profile: ProfileConfig;
  seo?: SeoConfig;
  theme?: ThemeConfig;
  sections: Section[];
  footer?: FooterConfig;
  stats?: StatsConfig;
}
