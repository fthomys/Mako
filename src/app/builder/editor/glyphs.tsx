import type { BlockType } from "../types";

// Small hand-drawn glyphs for the editor. Square caps and a 2px stroke so they
// read at 16px; each one depicts what it labels.

type P = { size?: number };

function Svg({ size = 16, children, fill = false }: P & { children: React.ReactNode; fill?: boolean }) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 16 16"
      fill={fill ? "currentColor" : "none"}
      stroke={fill ? "none" : "currentColor"}
      strokeWidth={2}
      strokeLinecap="square"
      aria-hidden="true"
      focusable="false"
    >
      {children}
    </svg>
  );
}

/**
 * The Mako mark, same as the favicon: one line that loops once and carries on
 * as an arrow, a link that leads anywhere. Cropped to the line so it sits beside
 * the name; its color is --b-mark (amber, darker on the light theme).
 */
export function MakoMark({ size = 22 }: P) {
  return (
    <svg width={Math.round((size * 60) / 42)} height={size} viewBox="2 8 60 42" aria-hidden="true" focusable="false">
      <g fill="none" stroke="var(--b-mark)" strokeWidth={6.5} strokeLinecap="round" strokeLinejoin="round">
        <path d="M6 44C18 44 29 41 35 33C41 25 40 15 33 14C26 13 22 22 26 30C30 39 42 42 57 34" />
        <path d="M46.3 31.4L57 34L53.3 44.3" />
      </g>
    </svg>
  );
}

export function GripGlyph() {
  return (
    <Svg fill>
      <rect x="4" y="2" width="3" height="3" />
      <rect x="9" y="2" width="3" height="3" />
      <rect x="4" y="6.5" width="3" height="3" />
      <rect x="9" y="6.5" width="3" height="3" />
      <rect x="4" y="11" width="3" height="3" />
      <rect x="9" y="11" width="3" height="3" />
    </Svg>
  );
}

export function ChevronGlyph() {
  return (
    <Svg>
      <path d="M4 6l4 4 4-4" />
    </Svg>
  );
}

export function WarnGlyph() {
  return (
    <Svg size={14}>
      <path d="M8 2L14.5 13.5H1.5z" strokeLinejoin="round" strokeWidth={1.6} />
      <path d="M8 6.5v3" strokeWidth={1.6} />
      <path d="M8 11.5v0.5" strokeWidth={1.6} />
    </Svg>
  );
}

/** Half-filled circle: switches the editor between dark and light. */
export function ContrastGlyph() {
  return (
    <svg width={18} height={18} viewBox="0 0 16 16" aria-hidden="true" focusable="false">
      <circle cx="8" cy="8" r="6" fill="none" stroke="currentColor" strokeWidth="1.75" />
      <path d="M8 2a6 6 0 0 1 0 12z" fill="currentColor" />
    </svg>
  );
}

export function CloseGlyph() {
  return (
    <Svg>
      <path d="M4 4l8 8M12 4l-8 8" />
    </Svg>
  );
}

export function TypeGlyph({ type }: { type: BlockType }) {
  switch (type) {
    case "link":
      return (
        <Svg>
          <path d="M7 9l2-2" />
          <path d="M8.5 4.5l1-1a2.5 2.5 0 0 1 3.5 3.5l-1 1" />
          <path d="M7.5 11.5l-1 1A2.5 2.5 0 0 1 3 9l1-1" />
        </Svg>
      );
    case "heading":
      return (
        <Svg>
          <path d="M3.5 3v10M12.5 3v10M3.5 8h9" />
        </Svg>
      );
    case "text":
      return (
        <Svg>
          <path d="M2.5 4h11M2.5 8h11M2.5 12h7" />
        </Svg>
      );
    case "button":
      return (
        <Svg>
          <rect x="1.5" y="4.5" width="13" height="7" rx="2" strokeWidth={1.75} />
        </Svg>
      );
    case "iconRow":
      return (
        <Svg fill>
          <circle cx="3" cy="8" r="2" />
          <circle cx="8" cy="8" r="2" />
          <circle cx="13" cy="8" r="2" />
        </Svg>
      );
    case "image":
      return (
        <Svg>
          <rect x="2" y="3" width="12" height="10" strokeWidth={1.75} />
          <path d="M2.5 12l4-4 3 3 2-2 2.5 2.5" strokeWidth={1.5} />
        </Svg>
      );
    case "embed":
      return (
        <Svg fill>
          <path d="M4.5 2.5l9 5.5-9 5.5z" />
        </Svg>
      );
    case "divider":
      return (
        <Svg>
          <path d="M1.5 8h13" />
        </Svg>
      );
    case "contact":
      return (
        <Svg>
          <rect x="1.5" y="3" width="13" height="10" strokeWidth={1.5} />
          <circle cx="5.5" cy="7" r="1.5" strokeWidth={1.5} />
          <path d="M3.5 11c.5-1 1.2-1.5 2-1.5s1.5.5 2 1.5M9.5 7h3M9.5 9.5h2" strokeWidth={1.5} />
        </Svg>
      );
    default:
      return null;
  }
}
