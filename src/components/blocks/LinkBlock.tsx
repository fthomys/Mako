import { Icon } from "@/components/Icon";
import { isExternal, linkAttrs } from "@/lib/url";
import type { LinkBlock as LinkBlockType } from "@/lib/types";

export function LinkBlock({ block, brandColors }: { block: LinkBlockType; brandColors: boolean }) {
  if (!block.label || !block.url) return null;
  const external = isExternal(block.url);

  return (
    <a className="mako-link" href={block.url} {...linkAttrs(block.url)}>
      {block.icon ? (
        <span className="mako-link__icon" aria-hidden="true">
          <Icon name={block.icon} size={20} brandColor={brandColors} />
        </span>
      ) : null}

      <span className="mako-link__body">
        <span className="mako-link__label">{block.label}</span>
        {block.description ? (
          <span className="mako-link__desc">{block.description}</span>
        ) : null}
      </span>

      <span className="mako-link__arrow" aria-hidden="true">
        <Icon name={external ? "arrow-up-right" : "chevron-right"} size={18} />
      </span>
    </a>
  );
}
