import { Icon } from "@/components/Icon";
import { linkAttrs } from "@/lib/url";
import type { ButtonBlock as ButtonBlockType } from "@/lib/types";

export function ButtonBlock({ block, brandColors }: { block: ButtonBlockType; brandColors: boolean }) {
  if (!block.label || !block.url) return null;
  const variant =
    block.variant === "outline" || block.variant === "ghost" ? block.variant : "solid";

  return (
    <a className={`mako-btn mako-btn--${variant}`} href={block.url} {...linkAttrs(block.url)}>
      {block.icon ? (
        <span className="mako-btn__icon" aria-hidden="true">
          <Icon name={block.icon} size={18} brandColor={brandColors} />
        </span>
      ) : null}
      <span>{block.label}</span>
    </a>
  );
}
