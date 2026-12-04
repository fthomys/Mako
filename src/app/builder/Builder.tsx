"use client";

import { useCallback, useEffect, useEffectEvent, useMemo, useRef, useState, type KeyboardEvent } from "react";
import { BLOCK_ID, type SiteConfig } from "@/lib/types";
import type { IconData } from "@/lib/icons";
import { PAGE_ICONS } from "@/components/page/blocks";
import { PROFILE_REF } from "@/components/page/PageView";
import { saveConfig, resolveIcons, getStats } from "./actions";
import { collectIconNames, stripIds } from "./types";
import { useEditor } from "./editor/useEditor";
import { PageTab } from "./editor/PageTab";
import { DesignTab } from "./editor/DesignTab";
import { SettingsTab } from "./editor/SettingsTab";
import { StatsTab } from "./editor/StatsTab";
import { Preview } from "./editor/Preview";
import { IconDatalist } from "./editor/fields";
import { ContrastGlyph, MakoMark } from "./editor/glyphs";
import { UI_COOKIE, type UiTheme } from "./ui-theme";

const TABS = [
  { id: "page", label: "Page" },
  { id: "design", label: "Design" },
  { id: "stats", label: "Stats" },
  { id: "settings", label: "Settings" },
] as const;
type Tab = (typeof TABS)[number]["id"];

/** Where each key moves the selected tab, from index `i` of `n`. */
const TAB_KEYS: Record<string, (i: number, n: number) => number> = {
  ArrowRight: (i, n) => (i + 1) % n,
  ArrowLeft: (i, n) => (i - 1 + n) % n,
  Home: () => 0,
  End: (_, n) => n - 1,
};

type SaveState = "saving" | "error" | "dirty" | "clean";
const STATUS_TEXT: Record<SaveState, string> = {
  saving: "Publishing…",
  error: "Not published",
  dirty: "Unpublished changes",
  clean: "All changes published",
};

function Status({ state, className = "" }: { state: SaveState; className?: string }) {
  return (
    <p className={`b-status ${className}`} data-state={state}>
      {STATUS_TEXT[state]}
    </p>
  );
}

function PublishButton({ state, onPublish, className = "" }: { state: SaveState; onPublish: () => void; className?: string }) {
  return (
    <button
      type="button"
      className={`b-btn b-btn--primary ${className}`}
      onClick={onPublish}
      disabled={state === "clean" || state === "saving"}
      aria-keyshortcuts="Control+S Meta+S"
      title="Publish to your live page (Ctrl+S)"
    >
      {state === "saving" ? "Publishing…" : "Publish"}
    </button>
  );
}

export function Builder({
  initialConfig,
  initialIcons,
  initialUi,
}: {
  initialConfig: SiteConfig;
  initialIcons: Record<string, IconData | null>;
  initialUi: UiTheme;
}) {
  const { config, dirty, actions, snapshot, markSaved } = useEditor(initialConfig);
  const savedShape = useMemo(() => stripIds(config), [config]);
  const [tab, setTab] = useState<Tab>("page");
  const [ui, setUi] = useState<UiTheme>(initialUi);
  const [icons, setIcons] = useState(initialIcons);
  const [openId, setOpenId] = useState<string | null>(null);
  const [reveal, setReveal] = useState<{ id: string; focus: boolean } | null>(null);
  const [saving, setSaving] = useState(false);
  const [saveError, setSaveError] = useState("");
  const [toast, setToast] = useState<{ id: number; message: string } | null>(null);
  const [announcement, setAnnouncement] = useState("");
  const [previewOpen, setPreviewOpen] = useState(false);
  const [clicks, setClicks] = useState<Record<string, number> | null>(null);
  const nameRef = useRef<HTMLInputElement>(null);
  const previewToggle = useRef<HTMLButtonElement>(null);

  // Last 30 days of clicks for the labels on each row. Rows just show no count if this fails.
  useEffect(() => {
    getStats(30)
      .then((s) => setClicks(s.clicks))
      .catch(() => {});
  }, []);

  // Resolve icon names on the server as they are typed, so the editor ships no icon set.
  useEffect(() => {
    const missing = [...collectIconNames(config), ...PAGE_ICONS].filter((n) => !(n in icons));
    if (missing.length === 0) return;
    const timer = setTimeout(() => {
      resolveIcons(missing)
        .then((map) => setIcons((prev) => ({ ...prev, ...map })))
        .catch(() => {});
    }, 300);
    return () => clearTimeout(timer);
  }, [config, icons]);

  const lookupIcon = useCallback(
    async (name: string) => {
      if (name in icons) return icons[name]?.title;
      try {
        const map = await resolveIcons([name]);
        setIcons((prev) => ({ ...prev, ...map }));
        return map[name]?.title;
      } catch {
        return undefined;
      }
    },
    [icons],
  );

  const publish = useCallback(async () => {
    if (saving) return;
    const rev = snapshot();
    setSaving(true);
    setSaveError("");
    try {
      const result = await saveConfig(savedShape);
      if (result.ok) markSaved(rev);
      else setSaveError(result.error);
    } catch {
      setSaveError("The server could not be reached. Check that Mako is running, then try again.");
    } finally {
      setSaving(false);
    }
  }, [savedShape, saving, snapshot, markSaved]);

  const onSaveShortcut = useEffectEvent(() => publish());
  useEffect(() => {
    const onKey = (e: globalThis.KeyboardEvent) => {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "s") {
        e.preventDefault();
        onSaveShortcut();
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);

  useEffect(() => {
    if (!dirty) return;
    const onUnload = (e: BeforeUnloadEvent) => e.preventDefault();
    window.addEventListener("beforeunload", onUnload);
    return () => window.removeEventListener("beforeunload", onUnload);
  }, [dirty]);

  useEffect(() => {
    if (!toast) return;
    const timer = setTimeout(() => setToast(null), 8000);
    return () => clearTimeout(timer);
  }, [toast]);

  useEffect(() => {
    if (!reveal || tab !== "page") return;
    const row = document.getElementById(`row-${reveal.id}`);
    if (!row) return;
    const smooth = !matchMedia("(prefers-reduced-motion: reduce)").matches;
    row.scrollIntoView({ block: "nearest", behavior: smooth ? "smooth" : "auto" });
    if (reveal.focus) {
      row.querySelector<HTMLElement>(".b-row__panel :is(input:not([hidden]), textarea, select, button)")?.focus({ preventScroll: true });
    }
  }, [reveal, tab]);

  const requestReveal = useCallback((id: string, focus: boolean) => setReveal({ id, focus }), []);
  const onRemoved = useCallback((message: string) => setToast({ id: Date.now(), message }), []);

  // Focus moves only after the re-render that lifts `inert` from the editor.
  const pendingFocus = useRef<"toggle" | "name" | null>(null);
  const [focusTick, setFocusTick] = useState(0);
  const requestFocus = useCallback((target: "toggle" | "name") => {
    pendingFocus.current = target;
    setFocusTick((n) => n + 1);
  }, []);
  useEffect(() => {
    const target = pendingFocus.current;
    if (!target || previewOpen || (target === "name" && tab !== "page")) return;
    pendingFocus.current = null;
    if (target === "toggle") previewToggle.current?.focus();
    else {
      nameRef.current?.scrollIntoView({ block: "center" });
      nameRef.current?.focus({ preventScroll: true });
    }
  }, [focusTick, previewOpen, tab]);

  const closePreview = useCallback(() => {
    setPreviewOpen(false);
    requestFocus("toggle");
  }, [requestFocus]);

  const onPreviewSelect = useCallback(
    (ref: string) => {
      setPreviewOpen(false);
      setTab("page");
      if (ref === PROFILE_REF) {
        requestFocus("name");
      } else if (BLOCK_ID.test(ref)) {
        setOpenId(ref);
        requestReveal(ref, false);
      }
    },
    [requestReveal, requestFocus],
  );

  const toggleUi = () => {
    const next: UiTheme = ui === "dark" ? "light" : "dark";
    setUi(next);
    document.cookie = `${UI_COOKIE}=${next}; path=/; max-age=31536000; samesite=lax`;
  };

  const onTabKey = (e: KeyboardEvent<HTMLButtonElement>) => {
    const move = TAB_KEYS[e.key];
    if (!move) return;
    e.preventDefault();
    const next = TABS[move(TABS.findIndex((t) => t.id === tab), TABS.length)].id;
    setTab(next);
    document.getElementById(`tab-${next}`)?.focus();
  };

  const saveState: SaveState = saving ? "saving" : saveError ? "error" : dirty ? "dirty" : "clean";

  return (
    <div className="b-root b-app" data-theme={ui}>
      <a className="b-skip" href="#b-panel">
        Skip to editor
      </a>

      <header className="b-top" inert={previewOpen}>
        <div className="b-brand">
          <MakoMark />
          <span className="b-brand__name">Mako</span>
        </div>

        <div className="b-tabs" role="tablist" aria-label="Editor">
          {TABS.map((t) => (
            <button
              key={t.id}
              id={`tab-${t.id}`}
              type="button"
              role="tab"
              className="b-tab"
              aria-selected={tab === t.id}
              aria-controls="b-panel"
              tabIndex={tab === t.id ? 0 : -1}
              onClick={() => setTab(t.id)}
              onKeyDown={onTabKey}
            >
              {t.label}
            </button>
          ))}
        </div>

        <Status state={saveState} className="b-wide-only" />

        <div className="b-actions">
          <a className="b-btn b-btn--quiet" href="/" target="_blank" rel="noopener noreferrer">
            View page<span className="b-sr"> (opens in a new tab)</span>
          </a>
          <button
            type="button"
            className="b-iconbtn"
            onClick={toggleUi}
            aria-label={ui === "dark" ? "Use light interface" : "Use dark interface"}
            title={ui === "dark" ? "Use light interface" : "Use dark interface"}
          >
            <ContrastGlyph />
          </button>
          <PublishButton state={saveState} onPublish={publish} className="b-wide-only" />
        </div>
      </header>

      {saveError ? (
        <div className="b-alert" role="alert" inert={previewOpen}>
          <p>
            <strong>Your changes were not published.</strong> {saveError}
          </p>
          <button type="button" className="b-btn" onClick={publish} disabled={saving}>
            Try again
          </button>
        </div>
      ) : null}

      <div className="b-body">
        <main id="b-panel" className="b-editor" role="tabpanel" aria-labelledby={`tab-${tab}`} tabIndex={-1} inert={previewOpen}>
          {tab === "page" ? (
            <PageTab
              config={config}
              actions={actions}
              icons={icons}
              openId={openId}
              setOpenId={setOpenId}
              reveal={requestReveal}
              onRemoved={onRemoved}
              lookupIcon={lookupIcon}
              nameRef={nameRef}
              announce={setAnnouncement}
              clicks={clicks}
            />
          ) : tab === "design" ? (
            <DesignTab config={config} actions={actions} />
          ) : tab === "stats" ? (
            <StatsTab config={config} icons={icons} actions={actions} />
          ) : (
            <SettingsTab config={config} actions={actions} />
          )}
        </main>

        <Preview
          config={savedShape}
          icons={icons}
          selected={openId}
          onSelect={onPreviewSelect}
          open={previewOpen}
          onClose={closePreview}
        />
      </div>

      <div className="b-dock" inert={previewOpen}>
        <Status state={saveState} />
        <button ref={previewToggle} type="button" className="b-btn" onClick={() => setPreviewOpen(true)} aria-haspopup="dialog">
          Preview
        </button>
        <PublishButton state={saveState} onPublish={publish} />
      </div>

      <div className="b-toast-region" role="status">
        {toast ? (
          <div className="b-toast" key={toast.id}>
            <span>{toast.message}.</span>
            <button
              type="button"
              className="b-btn b-btn--quiet"
              onClick={() => {
                actions.undoRemove();
                setToast(null);
                setAnnouncement("Restored.");
              }}
            >
              Undo
            </button>
          </div>
        ) : null}
      </div>
      <p className="b-sr" aria-live="polite">
        {announcement}
      </p>
      <IconDatalist />
    </div>
  );
}
