import type { SiteConfig } from "@/lib/types";
import type { IconData } from "@/lib/icons";

/** Editor → preview frame. Icons travel separately, only when the set changes. */
export type EditorMessage =
  | {
      type: "mako:render";
      config: SiteConfig;
      /** Id of the block being edited, outlined in the preview. */
      selected: string | null;
    }
  | { type: "mako:icons"; icons: Record<string, IconData | null> }
  /** Sent once the editor listens, in case the frame said "ready" before that. */
  | { type: "mako:ping" };

/** Preview frame → editor: ready to render, or the block (or "profile") that was clicked. */
export type FrameMessage = { type: "mako:ready" } | { type: "mako:select"; ref: string };
