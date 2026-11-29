// Glyphs drawn for Mako itself.

type P = { size?: number };

/** The Mako mark: a fin on the waterline, same as the favicon. */
export function FinMark({ size = 22 }: P) {
  return (
    <svg width={size} height={size} viewBox="0 0 64 64" aria-hidden="true" focusable="false">
      <path d="M20 46 C 29 31 36 23 47 16 C 43 28 41 39 41 46 Z" fill="var(--b-accent)" />
      <rect x="13" y="46" width="38" height="4.5" rx="2.25" fill="currentColor" opacity="0.55" />
    </svg>
  );
}
