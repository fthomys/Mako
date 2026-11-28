import type { Metadata, Viewport } from "next";
import type { SiteConfig } from "./types";
import { siteUrlFromConfig, absoluteUrl } from "./site";
import { sectionsOf } from "./blocks";
import { resolveThemeFromConfig } from "./theme";
import { isExternal } from "./url";

export function buildMetadata(config: SiteConfig): Metadata {
  const profile = config.profile ?? { name: "Mako" };
  const seo = config.seo ?? {};

  const title = seo.title || profile.name || "Mako";
  const description = seo.description || profile.bio || undefined;
  const url = siteUrlFromConfig(config);
  const ogImage = absoluteUrl(config, seo.ogImage || profile.avatar);

  return {
    title,
    description,
    applicationName: "Mako",
    keywords: seo.keywords && seo.keywords.length > 0 ? seo.keywords : undefined,
    metadataBase: url ? new URL(url) : undefined,
    alternates: url ? { canonical: "/" } : undefined,
    openGraph: {
      type: "website",
      title,
      description,
      url: url || undefined,
      siteName: profile.name || undefined,
      images: ogImage ? [{ url: ogImage }] : undefined,
    },
    twitter: {
      card: ogImage ? "summary_large_image" : "summary",
      title,
      description,
      images: ogImage ? [ogImage] : undefined,
    },
    robots: { index: true, follow: true },
  };
}

function collectSocialUrls(config: SiteConfig): string[] {
  const urls = new Set<string>();
  for (const section of sectionsOf(config)) {
    for (const block of section.blocks) {
      if (block.type === "iconRow" && Array.isArray(block.items)) {
        for (const item of block.items) {
          if (item?.url && isExternal(item.url)) urls.add(item.url);
        }
      } else if (block.type === "link" && block.url && isExternal(block.url)) {
        urls.add(block.url);
      }
    }
  }
  return [...urls];
}

export function buildJsonLd(config: SiteConfig): Record<string, unknown> {
  const profile = config.profile ?? { name: "Mako" };
  const url = siteUrlFromConfig(config);
  const image = absoluteUrl(config, profile.avatar);
  const sameAs = collectSocialUrls(config);

  const data: Record<string, unknown> = {
    "@context": "https://schema.org",
    "@type": "Person",
    name: profile.name || "Mako",
  };
  if (profile.bio) data.description = profile.bio;
  if (image) data.image = image;
  if (url) data.url = url;
  if (sameAs.length > 0) data.sameAs = sameAs;
  return data;
}

export function buildViewport(config: SiteConfig): Viewport {
  const theme = resolveThemeFromConfig(config);
  return {
    width: "device-width",
    initialScale: 1,
    themeColor: theme.tokens.bg,
    colorScheme: theme.tokens.scheme,
  };
}
