import type { IconData } from "@/lib/icons";

interface IconGlyphProps {
  data: IconData;
  size?: number;

  brandColor?: boolean;
}

export function IconGlyph({ data, size = 20, brandColor = false }: IconGlyphProps) {
  if (data.kind === "generic" && data.paths) {
    return (
      <svg
        width={size}
        height={size}
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth={1.75}
        strokeLinecap="round"
        strokeLinejoin="round"
        aria-hidden="true"
        focusable="false"
      >
        {data.paths.map((d, i) => (
          <path key={i} d={d} />
        ))}
      </svg>
    );
  }

  if (data.kind === "brand" && data.path) {
    return (
      <svg
        width={size}
        height={size}
        viewBox="0 0 24 24"
        fill={brandColor && data.hex ? `#${data.hex}` : "currentColor"}
        aria-hidden="true"
        focusable="false"
      >
        <path d={data.path} />
      </svg>
    );
  }

  return null;
}
