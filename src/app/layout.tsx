import type { CSSProperties } from "react";
import { preload } from "react-dom";
import "./globals.css";
import { getSiteConfig } from "@/lib/site";
import { resolveThemeFromConfig, themeToVars, preloadFontFiles, fontFaceCss } from "@/lib/theme";
import { buildMetadata, buildViewport } from "@/lib/metadata";

export async function generateMetadata() {
  return buildMetadata(await getSiteConfig());
}

export async function generateViewport() {
  return buildViewport(await getSiteConfig());
}

export default async function RootLayout({ children }: { children: React.ReactNode }) {
  const config = await getSiteConfig();
  const theme = resolveThemeFromConfig(config);
  const vars = themeToVars(theme) as CSSProperties;

  for (const file of preloadFontFiles(theme)) {
    preload(file, { as: "font", type: "font/woff2", crossOrigin: "anonymous" });
  }

  return (
    <html lang="en" style={vars}>
      <body>
        <style dangerouslySetInnerHTML={{ __html: fontFaceCss() }} />
        {children}
      </body>
    </html>
  );
}
