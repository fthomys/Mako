import type { ReactNode } from "react";
import type { IconData } from "@/lib/icons";
import type { Block, ImageBlock, EmbedBlock } from "@/lib/types";
import { CONTACT_LABEL, iconItemLabel, usableIconItems } from "@/lib/blocks";
import { resolveEmbed } from "@/lib/embed";
import { isExternal, linkAttrs, safeHref } from "@/lib/url";
import { IconGlyph } from "@/components/IconGlyph";

export type IconLookup = (name: string) => IconData | null;

/** Glyphs the page draws on its own, as opposed to icons the owner picks. */
const GLYPH = { external: "arrow-up-right", internal: "chevron-right", contact: "contact", download: "download" };
/** Resolved up front by the editor so the preview can draw them. */
export const PAGE_ICONS = Object.values(GLYPH);

export interface RenderContext {
  icon: IconLookup;
  brandColors: boolean;
  /** Editor preview: links become inert spans and embeds become placeholders. */
  preview: boolean;
}

function Glyph({ ctx, name, size, brand = true }: { ctx: RenderContext; name?: string; size: number; brand?: boolean }) {
  const data = name ? ctx.icon(name) : null;
  return data ? <IconGlyph data={data} size={size} brandColor={brand && ctx.brandColors} /> : null;
}

/** An <a> on the live page; a plain span in the editor preview so clicks select instead of navigate. */
export function Target({
  ctx,
  href,
  className,
  label,
  refId,
  trackId,
  download,
  children,
}: {
  ctx: RenderContext;
  href: string;
  className: string;
  label?: string;
  /** Set only in the preview: the block id a click there selects in the editor. */
  refId?: string;
  /** Block or icon id; clicks on it are counted when stats are on. */
  trackId?: string;
  download?: boolean;
  children: ReactNode;
}) {
  if (ctx.preview) {
    return (
      <span className={className} data-ref={refId} title={label}>
        {children}
      </span>
    );
  }
  return (
    <a
      className={className}
      href={href}
      aria-label={label}
      title={label}
      data-track={trackId}
      download={download || undefined}
      {...(download ? {} : linkAttrs(href))}
    >
      {children}
    </a>
  );
}

/** Icon, title, optional second line and a trailing glyph: links and contact cards. */
function LinkRowContent({
  ctx,
  icon,
  brand,
  label,
  description,
  trailing,
  newTab,
}: {
  ctx: RenderContext;
  icon?: string;
  brand: boolean;
  label: string;
  description?: string;
  trailing: string;
  newTab: boolean;
}) {
  return (
    <>
      {icon ? (
        <span className="mako-link__icon" aria-hidden="true">
          <Glyph ctx={ctx} name={icon} size={20} brand={brand} />
        </span>
      ) : null}
      <span className="mako-link__body">
        <span className="mako-link__label">{label}</span>
        {description ? <span className="mako-link__desc">{description}</span> : null}
      </span>
      <span className="mako-link__arrow" aria-hidden="true">
        <Glyph ctx={ctx} name={trailing} size={18} brand={false} />
      </span>
      {newTab ? <span className="mako-sr"> (opens in a new tab)</span> : null}
    </>
  );
}

export function BlockView({ block, ctx, refId }: { block: Block; ctx: RenderContext; refId?: string }) {
  switch (block.type) {
    case "link": {
      const href = safeHref(block.url)!;
      const external = isExternal(href);
      return (
        <Target ctx={ctx} href={href} className="mako-link" refId={refId} trackId={block.id}>
          <LinkRowContent
            ctx={ctx}
            icon={block.icon}
            brand
            label={block.label}
            description={block.description}
            trailing={external ? GLYPH.external : GLYPH.internal}
            newTab={external}
          />
        </Target>
      );
    }

    case "contact":
      return block.id ? (
        <Target ctx={ctx} href={`/contact/${block.id}`} className="mako-link mako-contact" refId={refId} trackId={block.id} download>
          <LinkRowContent
            ctx={ctx}
            icon={GLYPH.contact}
            brand={false}
            label={block.label?.trim() || CONTACT_LABEL}
            description={`Adds ${block.name} to your contacts`}
            trailing={GLYPH.download}
            newTab={false}
          />
        </Target>
      ) : null;

    case "button": {
      const href = safeHref(block.url)!;
      const variant = block.variant === "outline" || block.variant === "ghost" ? block.variant : "solid";
      return (
        <Target ctx={ctx} href={href} className={`mako-btn mako-btn--${variant}`} refId={refId} trackId={block.id}>
          {block.icon ? (
            <span className="mako-btn__icon" aria-hidden="true">
              <Glyph ctx={ctx} name={block.icon} size={18} />
            </span>
          ) : null}
          <span>{block.label}</span>
          {isExternal(href) ? <span className="mako-sr"> (opens in a new tab)</span> : null}
        </Target>
      );
    }

    case "iconRow":
      return (
        <ul className="mako-iconrow" data-ref={refId}>
          {usableIconItems(block).map((item, i) => {
            const label = iconItemLabel(item, ctx.icon(item.icon)?.title);
            return (
              <li key={item.id ?? i}>
                <Target ctx={ctx} href={safeHref(item.url)!} className="mako-iconbtn" label={label} trackId={item.id}>
                  <Glyph ctx={ctx} name={item.icon} size={22} />
                </Target>
              </li>
            );
          })}
        </ul>
      );

    case "heading": {
      const level = block.level === 3 || block.level === 4 ? block.level : 2;
      const Tag = `h${level}` as "h2" | "h3" | "h4";
      return (
        <Tag className="mako-heading" data-ref={refId}>
          {block.text}
        </Tag>
      );
    }

    case "text":
      return (
        <p className="mako-text" data-ref={refId}>
          {block.content}
        </p>
      );

    case "divider":
      return <hr className="mako-divider" data-ref={refId} />;

    case "image":
      return <ImageView block={block} ctx={ctx} refId={refId} />;

    case "embed":
      return <EmbedView block={block} ctx={ctx} refId={refId} />;
  }
}

function ImageView({ block, ctx, refId }: { block: ImageBlock; ctx: RenderContext; refId?: string }) {
  const img = (
    /* eslint-disable-next-line @next/next/no-img-element */
    <img
      className="mako-image__img"
      src={block.src}
      alt={block.alt ?? ""}
      width={block.width}
      height={block.height}
      loading="lazy"
      decoding="async"
    />
  );
  const href = safeHref(block.href);
  return (
    <figure className="mako-image" data-ref={refId}>
      {href ? (
        <Target ctx={ctx} href={href} className="mako-image__link" trackId={block.id}>
          {img}
        </Target>
      ) : (
        img
      )}
      {block.caption ? <figcaption className="mako-image__caption">{block.caption}</figcaption> : null}
    </figure>
  );
}

function EmbedView({ block, ctx, refId }: { block: EmbedBlock; ctx: RenderContext; refId?: string }) {
  const info = resolveEmbed(block);
  if (!info) return null;
  const sizing = info.aspectRatio ? { aspectRatio: info.aspectRatio } : { height: info.height };

  // The editor never loads third-party players: no tracking while you edit, and nothing to tab into.
  if (ctx.preview) {
    return (
      <div className={`mako-embed mako-embed--${block.provider} mako-embed--placeholder`} style={sizing} data-ref={refId}>
        <span>{info.title}</span>
      </div>
    );
  }

  return (
    <div className={`mako-embed mako-embed--${block.provider}`} style={info.aspectRatio ? sizing : undefined}>
      <iframe
        className="mako-embed__frame"
        src={info.src}
        title={info.title}
        loading="lazy"
        allow={info.allow}
        referrerPolicy="strict-origin-when-cross-origin"
        style={info.aspectRatio ? undefined : { height: info.height }}
        allowFullScreen
      />
    </div>
  );
}
