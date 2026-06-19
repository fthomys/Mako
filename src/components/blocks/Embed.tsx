import { resolveEmbed } from "@/lib/embed";
import type { EmbedBlock as EmbedBlockType } from "@/lib/types";

export function Embed({ block }: { block: EmbedBlockType }) {
  const info = resolveEmbed(block);
  if (!info) return null;

  const responsive = Boolean(info.aspectRatio);

  return (
    <div
      className={`mako-embed mako-embed--${block.provider}`}
      style={responsive ? { aspectRatio: info.aspectRatio } : undefined}
    >
      <iframe
        className="mako-embed__frame"
        src={info.src}
        title={info.title}
        loading="lazy"
        allow={info.allow}
        referrerPolicy="strict-origin-when-cross-origin"
        style={responsive ? undefined : { height: info.height }}
        allowFullScreen
      />
    </div>
  );
}
