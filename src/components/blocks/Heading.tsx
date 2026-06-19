import type { HeadingBlock as HeadingBlockType } from "@/lib/types";

export function Heading({ block }: { block: HeadingBlockType }) {
  if (!block.text) return null;
  const level = block.level === 3 || block.level === 4 ? block.level : 2;
  const Tag = `h${level}` as "h2" | "h3" | "h4";
  return <Tag className="mako-heading">{block.text}</Tag>;
}
