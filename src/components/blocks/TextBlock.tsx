import type { TextBlock as TextBlockType } from "@/lib/types";

export function TextBlock({ block }: { block: TextBlockType }) {
  if (!block.content) return null;

  return <p className="mako-text">{block.content}</p>;
}
