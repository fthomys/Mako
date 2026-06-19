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

export interface LinkBlock {
  type: "link";
  label: string;
  url: string;

  icon?: string;

  description?: string;
}

export interface IconRowBlock {
  type: "iconRow";
  items: Array<{
    icon: string;
    url: string;

    label?: string;
  }>;
}

export interface HeadingBlock {
  type: "heading";
  text: string;

  level?: 2 | 3 | 4;
}

export interface TextBlock {
  type: "text";

  content: string;
}

export interface DividerBlock {
  type: "divider";
}

export interface ImageBlock {
  type: "image";
  src: string;

  alt: string;

  href?: string;

  width?: number;
  height?: number;

  caption?: string;
}

export interface EmbedBlock {
  type: "embed";
  provider: "spotify" | "youtube";

  url: string;

  title?: string;
}

export interface ButtonBlock {
  type: "button";
  label: string;
  url: string;

  variant?: "solid" | "outline" | "ghost";
  icon?: string;
}

export type Block =
  | LinkBlock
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

export interface SiteConfig {
  profile: ProfileConfig;
  seo?: SeoConfig;
  theme?: ThemeConfig;
  sections: Section[];
  footer?: FooterConfig;
}
