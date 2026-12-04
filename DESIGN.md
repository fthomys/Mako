# Mako design direction: "Tiefsee"

Applies to the editor and login (`src/app/admin.css`). The public link page
belongs to its owner and is styled by the theme they pick (`src/lib/theme.ts`).

Dial: ENERGY 1 / RHYTHM 2 / MOTION 1

## Identity

The mark is a loop (`src/app/icon.svg`): one line that turns once and carries
on as an arrow, a link that leads anywhere. Amber line on deep slate; the
editor takes its colors from it.

- The live preview is the focal point. The editor around it stays quiet so the
  owner's own page colors read true.
- Rules instead of cards. Panels are separated by 1px lines; only the link
  rows, which you drag and open, are boxed.
- Motif: each section title sits on its own rule, one line carrying the
  content, like the single line of the mark.

## Color

| Token | Dark (default) | Light |
| --- | --- | --- |
| Background | `#0f151c` | `#f3efe6` |
| Surface | `#16202a` | `#fbf9f4` |
| Raised / hover | `#1d2935` | `#ebe6da` |
| Text | `#e6e2d8` | `#1d1b17` |
| Secondary text | `#9aa6b2` | `#5c574c` |
| Input borders | `#637488` | `#847d6e` |
| Accent (amber) | `#d8a657` | `#d8a657` fill, `#8a5a12` focus ring |
| Mark (`--b-mark`) | `#d8a657` | `#8a5a12` |
| Danger | `#f08a7e` | `#a93a2e` |

Amber appears only where something matters right now: the Publish button,
the "unpublished changes" marker, the open block, the active tab and focus.
"On" states (switches, selected segments) use an ink fill instead.

All text pairs meet WCAG AA (4.5:1); borders and focus rings meet 3:1.

## Type

- IBM Plex Sans for the interface: technical but warm, and it pairs with the
  mono below.
- IBM Plex Mono for URLs, colors and CSS, where 0/O and l/1 must be told apart.

## Shape and motion

- Radius 6px on controls and rows, 8px on theme tiles, a rounded phone outline
  around the preview.
- Shadows only on things that float: a dragged row, the toast.
- Motion: hover and state changes only (chevron turn, switch thumb), all off
  under `prefers-reduced-motion`.
