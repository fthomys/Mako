"use client";

import { useDeferredValue, useEffect, useEffectEvent, useRef, useState } from "react";
import type { SiteConfig } from "@/lib/types";
import type { EditorMessage, FrameMessage } from "../preview/protocol";
import type { IconMap } from "./fields";
import { CloseGlyph } from "./glyphs";

interface Props {
  config: SiteConfig;
  icons: IconMap;
  selected: string | null;
  onSelect: (ref: string) => void;
  /** Narrow screens show the preview as a full-screen dialog. */
  open: boolean;
  onClose: () => void;
}

const LOAD_TIMEOUT_MS = 10000;

export function Preview({ config, icons, selected, onSelect, open, onClose }: Props) {
  const frame = useRef<HTMLIFrameElement>(null);
  const closeBtn = useRef<HTMLButtonElement>(null);
  const [ready, setReady] = useState(false);
  const [failed, setFailed] = useState(false);
  // Typing stays responsive: the preview catches up when React has time.
  const shownConfig = useDeferredValue(config);
  const select = useEffectEvent(onSelect);

  useEffect(() => {
    const onMessage = (e: MessageEvent<FrameMessage>) => {
      if (e.origin !== window.location.origin || e.source !== frame.current?.contentWindow) return;
      if (e.data?.type === "mako:ready") {
        setReady(true);
        setFailed(false);
      } else if (e.data?.type === "mako:select" && typeof e.data.ref === "string") {
        select(e.data.ref);
      }
    };
    window.addEventListener("message", onMessage);
    // The frame is server-rendered and may have loaded before this listener existed.
    const ping: EditorMessage = { type: "mako:ping" };
    frame.current?.contentWindow?.postMessage(ping, window.location.origin);
    return () => window.removeEventListener("message", onMessage);
  }, []);

  useEffect(() => {
    if (ready) return;
    const timer = setTimeout(() => setFailed(true), LOAD_TIMEOUT_MS);
    return () => clearTimeout(timer);
  }, [ready]);

  const post = (message: EditorMessage) => frame.current?.contentWindow?.postMessage(message, window.location.origin);

  useEffect(() => {
    if (ready) post({ type: "mako:icons", icons });
  }, [ready, icons]);

  useEffect(() => {
    if (ready) post({ type: "mako:render", config: shownConfig, selected });
  }, [ready, shownConfig, selected]);

  useEffect(() => {
    if (!open) return;
    closeBtn.current?.focus();
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, [open, onClose]);

  return (
    <aside
      className="b-preview"
      data-open={open || undefined}
      aria-label="Preview"
      role={open ? "dialog" : undefined}
      aria-modal={open || undefined}
    >
      <div className="b-preview__bar">
        <p className="b-preview__title">Preview</p>
        <p className="b-preview__note">Click a block to edit it.</p>
        <button ref={closeBtn} type="button" className="b-btn b-preview__close" onClick={onClose}>
          <CloseGlyph /> Close preview
        </button>
      </div>
      <div className="b-phone">
        {!ready ? (
          <p className="b-phone__status" role="status">
            {failed
              ? "The preview did not load. Your edits are safe in this tab: publish them, then reload the editor."
              : "Loading preview…"}
          </p>
        ) : null}
        <iframe
          ref={frame}
          className="b-phone__screen"
          src="/builder/preview"
          title="Preview of your page"
          tabIndex={-1}
          data-ready={ready || undefined}
        />
      </div>
    </aside>
  );
}
