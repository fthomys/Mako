import { Icon } from "@/components/Icon";
import { humanize, linkAttrs } from "@/lib/url";
import type { IconRowBlock as IconRowBlockType } from "@/lib/types";

export function IconRow({ block, brandColors }: { block: IconRowBlockType; brandColors: boolean }) {
  const items = Array.isArray(block.items)
    ? block.items.filter((it) => it && it.icon && it.url)
    : [];
  if (items.length === 0) return null;

  return (
    <ul className="mako-iconrow">
      {items.map((item, i) => {
        const label = item.label || humanize(item.icon);
        return (
          <li key={i}>
            <a
              className="mako-iconbtn"
              href={item.url}
              aria-label={label}
              title={label}
              {...linkAttrs(item.url)}
            >
              <Icon name={item.icon} size={22} brandColor={brandColors} />
            </a>
          </li>
        );
      })}
    </ul>
  );
}
