import { linkAttrs } from "@/lib/url";
import type { FooterConfig } from "@/lib/types";

const MAKO_URL = "https://github.com/fthomys/mako";

export function Footer({ footer }: { footer?: FooterConfig }) {
  const showCredit = footer?.credit !== false;
  const links = Array.isArray(footer?.links)
    ? footer!.links!.filter((l) => l && l.label && l.url)
    : [];

  if (!showCredit && links.length === 0 && !footer?.text) return null;

  return (
    <footer className="mako-footer">
      {footer?.text ? <p className="mako-footer__text">{footer.text}</p> : null}

      {links.length > 0 ? (
        <nav className="mako-footer__links" aria-label="Footer">
          {links.map((link, i) => (
            <a key={i} href={link.url} {...linkAttrs(link.url)}>
              {link.label}
            </a>
          ))}
        </nav>
      ) : null}

      {showCredit ? (
        <p className="mako-footer__credit">
          Built with{" "}
          <a href={MAKO_URL} target="_blank" rel="noopener noreferrer">
            Mako
          </a>
        </p>
      ) : null}
    </footer>
  );
}
