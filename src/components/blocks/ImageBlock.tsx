import { linkAttrs } from "@/lib/url";
import type { ImageBlock as ImageBlockType } from "@/lib/types";

export function ImageBlock({ block }: { block: ImageBlockType }) {
  if (!block.src) return null;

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

  return (
    <figure className="mako-image">
      {block.href ? (
        <a className="mako-image__link" href={block.href} {...linkAttrs(block.href)}>
          {img}
        </a>
      ) : (
        img
      )}
      {block.caption ? <figcaption className="mako-image__caption">{block.caption}</figcaption> : null}
    </figure>
  );
}
