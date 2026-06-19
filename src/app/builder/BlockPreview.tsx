"use client";

import type { IconData } from "@/lib/icons";
import { IconGlyph } from "@/components/IconGlyph";
import { isExternal, humanize } from "@/lib/url";
import type { EditBlock } from "./types";

type IconLookup = (name: string) => IconData | null;

export function BlockPreview({
  block,
  icon,
  brandColors,
}: {
  block: EditBlock;
  icon: IconLookup;
  brandColors: boolean;
}) {
  switch (block.type) {
    case "link": {
      const arrow = icon(isExternal(block.url || "") ? "arrow-up-right" : "chevron-right");
      const ic = block.icon ? icon(block.icon) : null;
      return (
        <div className="mako-link">
          {ic ? (
            <span className="mako-link__icon">
              <IconGlyph data={ic} size={20} brandColor={brandColors} />
            </span>
          ) : null}
          <span className="mako-link__body">
            <span className="mako-link__label">{block.label || "Untitled link"}</span>
            {block.description ? (
              <span className="mako-link__desc">{block.description}</span>
            ) : null}
          </span>
          <span className="mako-link__arrow">
            {arrow ? <IconGlyph data={arrow} size={18} /> : null}
          </span>
        </div>
      );
    }

    case "button": {
      const variant =
        block.variant === "outline" || block.variant === "ghost" ? block.variant : "solid";
      const ic = block.icon ? icon(block.icon) : null;
      return (
        <span className={`mako-btn mako-btn--${variant}`}>
          {ic ? (
            <span className="mako-btn__icon">
              <IconGlyph data={ic} size={18} brandColor={brandColors} />
            </span>
          ) : null}
          <span>{block.label || "Button"}</span>
        </span>
      );
    }

    case "iconRow": {
      const items = (block.items ?? []).filter((it) => it && it.icon);
      return (
        <ul className="mako-iconrow">
          {items.map((it, i) => {
            const ic = icon(it.icon);
            return (
              <li key={i}>
                <span className="mako-iconbtn" title={it.label || humanize(it.icon)}>
                  {ic ? <IconGlyph data={ic} size={22} brandColor={brandColors} /> : it.icon}
                </span>
              </li>
            );
          })}
          {items.length === 0 ? <li className="bld-muted">empty icon row</li> : null}
        </ul>
      );
    }

    case "heading": {
      const level = block.level === 3 || block.level === 4 ? block.level : 2;
      const Tag = `h${level}` as "h2" | "h3" | "h4";
      return <Tag className="mako-heading">{block.text || "Heading"}</Tag>;
    }

    case "text":
      return <p className="mako-text">{block.content || "Text"}</p>;

    case "divider":
      return <hr className="mako-divider" />;

    case "image":
      return block.src ? (
        <figure className="mako-image">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img className="mako-image__img" src={block.src} alt={block.alt ?? ""} />
          {block.caption ? (
            <figcaption className="mako-image__caption">{block.caption}</figcaption>
          ) : null}
        </figure>
      ) : (
        <div className="bld-placeholder">No image selected</div>
      );

    case "embed":
      return (
        <div className="bld-placeholder">
          {block.provider} embed
          {block.url ? <span className="bld-muted"> · {block.url}</span> : null}
        </div>
      );

    default:
      return null;
  }
}
