import type { SiteConfig, Section } from "@/lib/types";
import { sanitizeCss, themeCss, type ResolvedTheme } from "@/lib/theme";
import { isVisible, sectionsOf } from "@/lib/blocks";
import { safeHref } from "@/lib/url";
import { BlockView, Target, type IconLookup, type RenderContext } from "./blocks";
import { Tracker } from "./Tracker";

const MAKO_URL = "https://github.com/fthomys/mako";

/** Marks the profile header in the preview, so clicking it opens the profile fields. */
export const PROFILE_REF = "profile";

interface PageViewProps {
  config: SiteConfig;
  theme: ResolvedTheme;
  icon: IconLookup;
  preview?: boolean;
}

/**
 * The theme as :root variables, then the owner's custom CSS, so the CSS can
 * override any variable. Used by the public page and the editor preview alike.
 */
export function ThemeStyles({ theme, customCss }: { theme: ResolvedTheme; customCss?: string }) {
  const css = sanitizeCss(customCss);
  return (
    <>
      <style dangerouslySetInnerHTML={{ __html: themeCss(theme) }} />
      {css ? <style dangerouslySetInnerHTML={{ __html: css }} /> : null}
    </>
  );
}

/**
 * The public link page. Rendered on the server for visitors and inside the
 * editor's preview frame on the client, so both always match.
 */
export function PageView({ config, theme, icon, preview = false }: PageViewProps) {
  const ctx: RenderContext = { icon, brandColors: theme.brandColors, preview };

  return (
    <>
      <Background theme={theme} />
      <div className="mako-shell">
        <main id="main" className="mako-main">
          <Profile profile={config.profile} refId={preview ? PROFILE_REF : undefined} />
          {sectionsOf(config).map((section, si) => (
            <SectionView key={si} section={section} ctx={ctx} />
          ))}
        </main>
        <Footer footer={config.footer} ctx={ctx} />
      </div>
      {!preview && config.stats?.enabled !== false ? <Tracker /> : null}
    </>
  );
}

function Background({ theme }: { theme: ResolvedTheme }) {
  const { background, backgroundImage, backgroundOverlay } = theme;
  if (background === "image" && backgroundImage) {
    return (
      <div className="mako-bg" aria-hidden="true">
        <div className="mako-bg__img" style={{ backgroundImage: `url("${backgroundImage.replace(/["\\]/g, "")}")` }} />
        <div className="mako-bg__overlay" style={{ opacity: backgroundOverlay }} />
      </div>
    );
  }
  if (background === "grid" || background === "dots") {
    return <div className={`mako-bg mako-bg--${background}`} aria-hidden="true" />;
  }
  return null;
}

function Profile({ profile, refId }: { profile: SiteConfig["profile"]; refId?: string }) {
  if (!profile?.name && !profile?.avatar && !profile?.bio) return null;
  return (
    <header className="mako-profile" data-ref={refId}>
      {profile.avatar ? (
        /* eslint-disable-next-line @next/next/no-img-element */
        <img className="mako-avatar" src={profile.avatar} alt="" width={96} height={96} decoding="async" />
      ) : null}
      {profile.tagline ? <p className="mako-profile__tagline">{profile.tagline}</p> : null}
      {profile.name ? <h1 className="mako-profile__name">{profile.name}</h1> : null}
      {profile.bio ? <p className="mako-profile__bio">{profile.bio}</p> : null}
    </header>
  );
}

function SectionView({ section, ctx }: { section: Section; ctx: RenderContext }) {
  const blocks = section.blocks.filter((block) => isVisible(block));
  if (blocks.length === 0) return null;

  const layout = section.layout === "grid" || section.layout === "row" ? section.layout : "stack";
  return (
    <section className="mako-section">
      {section.title ? <h2 className="mako-section__title">{section.title}</h2> : null}
      <div className={`mako-blocks mako-blocks--${layout}`}>
        {blocks.map((block, i) => (
          <BlockView key={block.id ?? i} block={block} ctx={ctx} refId={ctx.preview ? block.id : undefined} />
        ))}
      </div>
    </section>
  );
}

function Footer({ footer, ctx }: { footer?: SiteConfig["footer"]; ctx: RenderContext }) {
  const showCredit = footer?.credit !== false;
  const links = (footer?.links ?? []).filter((l) => l?.label && safeHref(l.url));
  if (!showCredit && links.length === 0 && !footer?.text) return null;

  return (
    <footer className="mako-footer">
      {footer?.text ? <p className="mako-footer__text">{footer.text}</p> : null}
      {links.length > 0 ? (
        <nav className="mako-footer__links" aria-label="Footer">
          {links.map((l, i) => (
            <Target key={i} ctx={ctx} href={safeHref(l.url)!} className="mako-footer__link">
              {l.label}
            </Target>
          ))}
        </nav>
      ) : null}
      {showCredit ? (
        <p className="mako-footer__credit">
          Built with{" "}
          <Target ctx={ctx} href={MAKO_URL} className="mako-footer__link">
            Mako
          </Target>
        </p>
      ) : null}
    </footer>
  );
}
