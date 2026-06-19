import type { Block } from "@/lib/types";
import { LinkBlock } from "./LinkBlock";
import { IconRow } from "./IconRow";
import { Heading } from "./Heading";
import { TextBlock } from "./TextBlock";
import { Divider } from "./Divider";
import { ImageBlock } from "./ImageBlock";
import { Embed } from "./Embed";
import { ButtonBlock } from "./ButtonBlock";

export function BlockRenderer({ block, brandColors }: { block: Block; brandColors: boolean }) {
  switch (block.type) {
    case "link":
      return <LinkBlock block={block} brandColors={brandColors} />;
    case "iconRow":
      return <IconRow block={block} brandColors={brandColors} />;
    case "heading":
      return <Heading block={block} />;
    case "text":
      return <TextBlock block={block} />;
    case "divider":
      return <Divider />;
    case "image":
      return <ImageBlock block={block} />;
    case "embed":
      return <Embed block={block} />;
    case "button":
      return <ButtonBlock block={block} brandColors={brandColors} />;
    default:
      return null;
  }
}
