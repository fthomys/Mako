import { resolveIconData } from "@/lib/icons";
import { IconGlyph } from "./IconGlyph";

interface IconProps {
  name: string;
  size?: number;

  brandColor?: boolean;
  className?: string;
}

export function Icon({ name, size = 20, brandColor = false, className }: IconProps) {
  const data = name ? resolveIconData(name) : null;
  if (!data) return null;
  return <IconGlyph data={data} size={size} brandColor={brandColor} className={className} />;
}
