"use client";

import { useEffect } from "react";

// Module scope, so React's double effect run in development counts one view, not two.
let viewSent = false;

function send(body: { t: "view" } | { t: "click"; id: string }) {
  const data = JSON.stringify(body);
  if (navigator.sendBeacon?.("/api/hit", new Blob([data], { type: "application/json" }))) return;
  fetch("/api/hit", { method: "POST", body: data, keepalive: true, headers: { "Content-Type": "application/json" } }).catch(() => {});
}

/**
 * Counts one page view and clicks on links marked with data-track.
 * Sends no identifiers; the server keeps only a per-day count.
 */
export function Tracker() {
  useEffect(() => {
    if (!viewSent) {
      viewSent = true;
      send({ t: "view" });
    }
    const onClick = (e: MouseEvent) => {
      if (e.type === "auxclick" && e.button !== 1) return;
      const id = (e.target instanceof Element ? e.target.closest("[data-track]") : null)?.getAttribute("data-track");
      if (id) send({ t: "click", id });
    };
    document.addEventListener("click", onClick, true);
    document.addEventListener("auxclick", onClick, true);
    return () => {
      document.removeEventListener("click", onClick, true);
      document.removeEventListener("auxclick", onClick, true);
    };
  }, []);
  return null;
}
