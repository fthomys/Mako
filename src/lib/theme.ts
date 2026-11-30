import type {
  BackgroundKind,
  ColorOverrides,
  FontName,
  SiteConfig,
  ThemeConfig,
  ThemePreset,
} from "./types";

/** Every color a theme sets; custom colors override them one by one. */
export interface ThemeTokens extends Required<ColorOverrides> {
  radius: number;

  scheme: "dark" | "light";

  background: BackgroundKind;

  patternColor: string;
}

export const PRESETS: Record<ThemePreset, ThemeTokens> = {
  midnight: {
    bg: "#0d0f12",
    bgElev: "#151820",
    bgHover: "#1c2029",
    fg: "#e8e6e1",
    fgMuted: "#989488",
    border: "#262a30",
    borderStrong: "#363b44",
    accent: "#d8a657",
    accentFg: "#0d0f12",
    ring: "#d8a657",
    radius: 8,
    scheme: "dark",
    background: "solid",
    patternColor: "rgba(255, 255, 255, 0.035)",
  },

  paper: {
    bg: "#f3efe7",
    bgElev: "#fbf9f3",
    bgHover: "#ece7db",
    fg: "#21201c",
    fgMuted: "#6c675c",
    border: "#ddd6c7",
    borderStrong: "#c9c0ad",
    accent: "#b3502a",
    accentFg: "#fbf9f3",
    ring: "#b3502a",
    radius: 8,
    scheme: "light",
    background: "solid",
    patternColor: "rgba(0, 0, 0, 0.04)",
  },

  terminal: {
    bg: "#060807",
    bgElev: "#0b0f0d",
    bgHover: "#11170f",
    fg: "#8fdc9a",
    fgMuted: "#5f8f66",
    border: "#16271b",
    borderStrong: "#203a28",
    accent: "#c8ff6a",
    accentFg: "#060807",
    ring: "#8fdc9a",
    radius: 2,
    scheme: "dark",
    background: "grid",
    patternColor: "rgba(120, 255, 140, 0.06)",
  },

  mono: {
    bg: "#fafafa",
    bgElev: "#ffffff",
    bgHover: "#f0f0f0",
    fg: "#111111",
    fgMuted: "#6b6b6b",
    border: "#e3e3e3",
    borderStrong: "#cfcfcf",
    accent: "#111111",
    accentFg: "#fafafa",
    ring: "#111111",
    radius: 4,
    scheme: "light",
    background: "solid",
    patternColor: "rgba(0, 0, 0, 0.05)",
  },

  noir: {
    bg: "#000000",
    bgElev: "#0c0c0c",
    bgHover: "#161616",
    fg: "#f5f5f5",
    fgMuted: "#8a8a8a",
    border: "#222222",
    borderStrong: "#333333",
    accent: "#f5f5f5",
    accentFg: "#000000",
    ring: "#f5f5f5",
    radius: 2,
    scheme: "dark",
    background: "solid",
    patternColor: "rgba(255, 255, 255, 0.05)",
  },

  sandstone: {
    bg: "#ece3d4",
    bgElev: "#f6f0e6",
    bgHover: "#e3d8c5",
    fg: "#3a2f24",
    fgMuted: "#6b5d4b",
    border: "#d6c8b2",
    borderStrong: "#c2b196",
    accent: "#8a5a2b",
    accentFg: "#f6f0e6",
    ring: "#8a5a2b",
    radius: 10,
    scheme: "light",
    background: "solid",
    patternColor: "rgba(0, 0, 0, 0.04)",
  },

  ember: {
    bg: "#161311",
    bgElev: "#1f1a17",
    bgHover: "#28221d",
    fg: "#ece4dc",
    fgMuted: "#9a8d80",
    border: "#322a24",
    borderStrong: "#453a31",
    accent: "#e2703a",
    accentFg: "#161311",
    ring: "#e2703a",
    radius: 8,
    scheme: "dark",
    background: "solid",
    patternColor: "rgba(255, 255, 255, 0.035)",
  },

  moss: {
    bg: "#101512",
    bgElev: "#171e19",
    bgHover: "#1e2620",
    fg: "#e2e8e2",
    fgMuted: "#8a978c",
    border: "#26302a",
    borderStrong: "#354036",
    accent: "#8fb585",
    accentFg: "#101512",
    ring: "#8fb585",
    radius: 8,
    scheme: "dark",
    background: "solid",
    patternColor: "rgba(255, 255, 255, 0.035)",
  },

  custom: {
    bg: "#101114",
    bgElev: "#181a1f",
    bgHover: "#20232a",
    fg: "#e8e8ea",
    fgMuted: "#9aa0aa",
    border: "#272a31",
    borderStrong: "#373b44",
    accent: "#9aa0aa",
    accentFg: "#101114",
    ring: "#9aa0aa",
    radius: 8,
    scheme: "dark",
    background: "solid",
    patternColor: "rgba(255, 255, 255, 0.04)",
  },
};

export const DEFAULT_PRESET: ThemePreset = "midnight";

/** Order and names for the theme picker. "custom" is reached by overriding colors. */
export const PRESET_OPTIONS: Array<{ id: Exclude<ThemePreset, "custom">; label: string }> = [
  { id: "midnight", label: "Midnight" },
  { id: "paper", label: "Paper" },
  { id: "sandstone", label: "Sandstone" },
  { id: "mono", label: "Mono" },
  { id: "noir", label: "Noir" },
  { id: "ember", label: "Ember" },
  { id: "moss", label: "Moss" },
  { id: "terminal", label: "Terminal" },
];

type FontCategory = "mono" | "serif" | "sans";

interface FontFace {
  weight: number;
  style?: "normal" | "italic";
  file: string;
}

interface FontEntry {
  family: string;

  category: FontCategory;
  faces: FontFace[];

  features?: string;

  hasItalic?: boolean;
}

export const FONTS: Record<FontName, FontEntry> = {
  "Monaspace Krypton": {
    family: "Monaspace Krypton",
    category: "mono",
    features: '"calt" 1, "liga" 1',
    hasItalic: true,
    faces: [
      { weight: 400, file: "/fonts/monaspace-krypton-400.woff2" },
      { weight: 500, file: "/fonts/monaspace-krypton-500.woff2" },
      { weight: 700, file: "/fonts/monaspace-krypton-700.woff2" },
      { weight: 400, style: "italic", file: "/fonts/monaspace-krypton-italic-400.woff2" },
    ],
  },

  "Monaspace Xenon": {
    family: "Monaspace Xenon",
    category: "mono",
    features: '"calt" 1, "liga" 1',
    faces: [
      { weight: 400, file: "/fonts/monaspace-xenon-400.woff2" },
      { weight: 700, file: "/fonts/monaspace-xenon-700.woff2" },
    ],
  },
  "IBM Plex Mono": {
    family: "IBM Plex Mono",
    category: "mono",
    features: '"zero" 1',
    faces: [
      { weight: 400, file: "/fonts/ibm-plex-mono-400.woff2" },
      { weight: 500, file: "/fonts/ibm-plex-mono-500.woff2" },
      { weight: 600, file: "/fonts/ibm-plex-mono-600.woff2" },
    ],
  },

  Montserrat: {
    family: "Montserrat",
    category: "sans",
    faces: [
      { weight: 400, file: "/fonts/montserrat-400.woff2" },
      { weight: 500, file: "/fonts/montserrat-500.woff2" },
      { weight: 700, file: "/fonts/montserrat-700.woff2" },
    ],
  },
};

export const DEFAULT_FONT: FontName = "Montserrat";

const FALLBACK: Record<FontCategory, string> = {
  mono: 'ui-monospace, "SFMono-Regular", "SF Mono", Menlo, Consolas, "Liberation Mono", monospace',
  serif: 'Iowan Old Style, Charter, Georgia, "Times New Roman", serif',
  sans: '"Helvetica Neue", Helvetica, Arial, sans-serif',
};

function isBuiltinFont(name: string | undefined): name is FontName {
  return typeof name === "string" && name in FONTS;
}

export function sanitizeCss(css?: string): string {
  if (!css) return "";
  return css.replace(/<\/style/gi, "").slice(0, 20000);
}

export function fontStack(name: FontName): string {
  const entry = FONTS[name] ?? FONTS[DEFAULT_FONT];
  return `"${entry.family}", ${FALLBACK[entry.category]}`;
}

export interface ResolvedTheme {
  /** The preset the tokens start from, after falling back for unknown names. */
  preset: ThemePreset;
  tokens: ThemeTokens;
  bodyFont: FontName;
  displayFont: FontName;
  background: BackgroundKind;
  backgroundImage?: string;
  backgroundOverlay: number;
  brandColors: boolean;
}

function clamp(n: number, min: number, max: number): number {
  return Math.min(max, Math.max(min, n));
}

export function resolveTheme(theme: ThemeConfig = {}): ResolvedTheme {
  const preset = (theme.preset && PRESETS[theme.preset]) ? theme.preset : DEFAULT_PRESET;
  const base = PRESETS[preset];

  const c: ColorOverrides = theme.colors ?? {};
  const tokens: ThemeTokens = {
    ...base,
    bg: c.bg ?? base.bg,
    bgElev: c.bgElev ?? base.bgElev,
    bgHover: c.bgHover ?? base.bgHover,
    fg: c.fg ?? base.fg,
    fgMuted: c.fgMuted ?? base.fgMuted,
    border: c.border ?? base.border,
    borderStrong: c.borderStrong ?? base.borderStrong,
    accent: c.accent ?? theme.accent ?? base.accent,
    accentFg: c.accentFg ?? base.accentFg,
    ring: c.ring ?? theme.accent ?? base.ring,
    radius: typeof theme.radius === "number" ? clamp(theme.radius, 0, 28) : base.radius,
  };

  const bodyFont = isBuiltinFont(theme.font) ? theme.font : DEFAULT_FONT;
  const displayFont = isBuiltinFont(theme.displayFont) ? theme.displayFont : bodyFont;

  const bg = theme.background ?? {};
  const background: BackgroundKind = bg.kind ?? base.background;
  const backgroundOverlay =
    typeof bg.overlay === "number" ? clamp(bg.overlay, 0, 1) : 0.5;

  return {
    preset,
    tokens,
    bodyFont,
    displayFont,
    background,
    backgroundImage: bg.image,
    backgroundOverlay,
    brandColors: theme.brandColors === true,
  };
}

export function resolveThemeFromConfig(config: SiteConfig): ResolvedTheme {
  return resolveTheme(config.theme);
}

function themeToVars(resolved: ResolvedTheme): Record<string, string> {
  const t = resolved.tokens;
  return {
    "--mako-bg": t.bg,
    "--mako-bg-elev": t.bgElev,
    "--mako-bg-hover": t.bgHover,
    "--mako-fg": t.fg,
    "--mako-fg-muted": t.fgMuted,
    "--mako-border": t.border,
    "--mako-border-strong": t.borderStrong,
    "--mako-accent": t.accent,
    "--mako-accent-fg": t.accentFg,
    "--mako-ring": t.ring,
    "--mako-radius": `${t.radius}px`,
    "--mako-pattern-color": t.patternColor,
    "--mako-font-body": fontStack(resolved.bodyFont),
    "--mako-font-display": fontStack(resolved.displayFont),
    "--mako-font-features": FONTS[resolved.bodyFont].features ?? "normal",
    "--mako-font-features-display": FONTS[resolved.displayFont].features ?? "normal",

    "--mako-tagline-style": FONTS[resolved.bodyFont].hasItalic ? "italic" : "normal",
  };
}

/**
 * The theme as a stylesheet rule instead of inline styles, so a later
 * `:root { --mako-accent: ... }` in custom CSS can still override it.
 */
export function themeCss(resolved: ResolvedTheme): string {
  const decls = Object.entries(themeToVars(resolved))
    .map(([k, v]) => `${k}:${v.replace(/[<>{}]/g, "")}`)
    .join(";");
  return `:root{${decls};color-scheme:${resolved.tokens.scheme}}`;
}

export function fontFaceCss(): string {
  const blocks: string[] = [];
  for (const entry of Object.values(FONTS)) {
    for (const face of entry.faces) {
      blocks.push(
        `@font-face{font-family:"${entry.family}";font-style:${face.style ?? "normal"};` +
          `font-weight:${face.weight};font-display:swap;` +
          `src:url("${face.file}") format("woff2")}`,
      );
    }
  }
  return blocks.join("");
}

export function preloadFontFiles(resolved: ResolvedTheme): string[] {
  const families = new Set<FontName>([resolved.bodyFont, resolved.displayFont]);
  const files: string[] = [];
  for (const name of families) {
    for (const face of FONTS[name].faces) {
      if (face.style === "italic") continue;
      if (!files.includes(face.file)) files.push(face.file);
    }
  }
  return files;
}
