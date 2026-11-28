import { preload } from "react-dom";
import { PageView, ThemeStyles } from "@/components/page/PageView";
import { getSiteConfig, isEmpty } from "@/lib/site";
import { resolveThemeFromConfig, preloadFontFiles } from "@/lib/theme";
import { resolveIconData } from "@/lib/icons";
import { buildJsonLd, buildMetadata, buildViewport } from "@/lib/metadata";

export const dynamic = "force-dynamic";

export async function generateMetadata() {
  return buildMetadata(await getSiteConfig());
}

export async function generateViewport() {
  return buildViewport(await getSiteConfig());
}

export default async function Page() {
  const config = await getSiteConfig();
  const theme = resolveThemeFromConfig(config);

  for (const file of preloadFontFiles(theme)) {
    preload(file, { as: "font", type: "font/woff2", crossOrigin: "anonymous" });
  }

  if (isEmpty(config)) {
    return (
      <>
        <ThemeStyles theme={theme} />
        <div className="mako-shell">
          <main id="main" className="mako-main mako-empty">
            <h1 className="mako-empty__title">This page is empty</h1>
            <p className="mako-empty__hint">
              If it is yours, <a href="/login">log in</a> with your admin key to add a profile and links.
            </p>
          </main>
        </div>
      </>
    );
  }

  return (
    <>
      <ThemeStyles theme={theme} customCss={config.theme?.customCss} />
      <a className="mako-skip" href="#main">
        Skip to links
      </a>
      <PageView config={config} theme={theme} icon={resolveIconData} />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(buildJsonLd(config)).replace(/</g, "\\u003c") }}
      />
    </>
  );
}
