import { Background } from "@/components/Background";
import { Profile } from "@/components/Profile";
import { Section } from "@/components/Section";
import { Footer } from "@/components/Footer";
import { getSiteConfig, sectionsOf, isEmpty } from "@/lib/site";
import { preload } from "react-dom";
import { resolveThemeFromConfig, sanitizeCss, themeCss, preloadFontFiles } from "@/lib/theme";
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
        <style dangerouslySetInnerHTML={{ __html: themeCss(theme) }} />
        <Background theme={theme} />
        <div className="mako-shell">
          <main id="main" className="mako-main mako-empty">
            <p className="mako-empty__title">Nothing here yet</p>
            <p className="mako-empty__hint">This Mako page has not been set up.</p>
          </main>
        </div>
      </>
    );
  }

  const pageSections = sectionsOf(config);
  const jsonLd = buildJsonLd(config);
  const customCss = sanitizeCss(config.theme?.customCss);

  return (
    <>
      <style dangerouslySetInnerHTML={{ __html: themeCss(theme) }} />
      <a className="mako-skip" href="#main">
        Skip to content
      </a>

      {customCss ? <style dangerouslySetInnerHTML={{ __html: customCss }} /> : null}

      <Background theme={theme} />

      <div className="mako-shell">
        <main id="main" className="mako-main">
          <Profile profile={config.profile} />
          {pageSections.map((section, i) => (
            <Section key={i} section={section} brandColors={theme.brandColors} />
          ))}
        </main>

        <Footer footer={config.footer} />
      </div>

      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd).replace(/</g, "\\u003c") }}
      />
    </>
  );
}
