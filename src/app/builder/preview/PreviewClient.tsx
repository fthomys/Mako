"use client";

import { useEffect, useState } from "react";
import type { SiteConfig } from "@/lib/types";
import { BLOCK_ID } from "@/lib/types";
import type { IconData } from "@/lib/icons";
import { PageView, ThemeStyles } from "@/components/page/PageView";
import { resolveTheme } from "@/lib/theme";
import type { EditorMessage, FrameMessage } from "./protocol";

function send(message: FrameMessage) {
  window.parent.postMessage(message, window.location.origin);
}

/** Runs inside the editor's preview iframe and renders whatever the editor sends. */
export function PreviewClient() {
  const [page, setPage] = useState<{ config: SiteConfig; selected: string | null } | null>(null);
  const [icons, setIcons] = useState<Record<string, IconData | null>>({});

  useEffect(() => {
    const onMessage = (e: MessageEvent<EditorMessage>) => {
      if (e.origin !== window.location.origin || e.source !== window.parent) return;
      if (e.data?.type === "mako:render") setPage({ config: e.data.config, selected: e.data.selected });
      else if (e.data?.type === "mako:icons") setIcons(e.data.icons);
      else if (e.data?.type === "mako:ping") send({ type: "mako:ready" });
    };
    const onClick = (e: MouseEvent) => {
      const ref = (e.target instanceof Element ? e.target.closest("[data-ref]") : null)?.getAttribute("data-ref");
      if (ref) send({ type: "mako:select", ref });
    };
    window.addEventListener("message", onMessage);
    document.addEventListener("click", onClick);
    send({ type: "mako:ready" });
    return () => {
      window.removeEventListener("message", onMessage);
      document.removeEventListener("click", onClick);
    };
  }, []);

  const selected = page?.selected && BLOCK_ID.test(page.selected) ? page.selected : null;

  useEffect(() => {
    if (!selected) return;
    const el = document.querySelector(`[data-ref="${selected}"]`);
    el?.scrollIntoView({ block: "nearest", behavior: matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth" });
  }, [selected]);

  if (!page) return null;

  const theme = resolveTheme(page.config.theme);
  return (
    <>
      <ThemeStyles theme={theme} customCss={page.config.theme?.customCss} />
      <style>{`[data-ref]{cursor:pointer}${selected ? `[data-ref="${selected}"]{outline:2px solid var(--mako-ring);outline-offset:4px}` : ""}`}</style>
      <PageView config={page.config} theme={theme} icon={(name) => icons[name] ?? null} preview />
    </>
  );
}
