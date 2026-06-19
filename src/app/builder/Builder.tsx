"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { arrayMove } from "@dnd-kit/sortable";
import type { SiteConfig, Block, ThemeConfig } from "@/lib/types";
import type { IconData } from "@/lib/icons";
import { Canvas } from "./Canvas";
import { Inspector } from "./Inspector";
import { IconDatalist } from "./fields";
import { saveConfig, resolveIcons, logout } from "./actions";
import {
  withIds,
  stripIds,
  newSection,
  newBlock,
  collectIconNames,
  type BuilderApi,
  type EditBlock,
  type EditConfig,
  type Selection,
} from "./types";

const CHROME_ICONS = ["arrow-up-right", "chevron-right"];

type Status = "idle" | "saving" | "saved" | "error";

export function Builder({
  initialConfig,
  initialIcons,
}: {
  initialConfig: SiteConfig;
  initialIcons: Record<string, IconData | null>;
}) {
  const [config, setConfig] = useState<EditConfig>(() => withIds(initialConfig));
  const [selection, setSelection] = useState<Selection>({ kind: "profile" });
  const [icons, setIcons] = useState<Record<string, IconData | null>>(initialIcons);
  const [dirty, setDirty] = useState(false);
  const [status, setStatus] = useState<Status>("idle");
  const [error, setError] = useState("");
  const resolveTimer = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    const wanted = [...collectIconNames(config), ...CHROME_ICONS];
    const missing = wanted.filter((n) => !(n in icons));
    if (missing.length === 0) return;
    if (resolveTimer.current) clearTimeout(resolveTimer.current);
    resolveTimer.current = setTimeout(() => {
      resolveIcons(missing).then((map) => setIcons((prev) => ({ ...prev, ...map })));
    }, 350);
    return () => {
      if (resolveTimer.current) clearTimeout(resolveTimer.current);
    };
  }, [config, icons]);

  const iconLookup = useCallback((name: string) => icons[name] ?? null, [icons]);

  const update = useCallback((fn: (prev: EditConfig) => EditConfig) => {
    setConfig(fn);
    setDirty(true);
    setStatus("idle");
  }, []);

  const api = useMemo<BuilderApi>(() => {
    const mergeTheme = (prev: EditConfig, patch: Record<string, unknown>): EditConfig => ({
      ...prev,
      theme: { ...(prev.theme ?? {}), ...patch } as ThemeConfig,
    });
    return {
      select: setSelection,
      patchProfile: (patch) =>
        update((p) => ({ ...p, profile: { ...p.profile, ...patch } })),
      patchSeo: (patch) => update((p) => ({ ...p, seo: { ...(p.seo ?? {}), ...patch } })),
      patchTheme: (patch) => update((p) => mergeTheme(p, patch)),
      patchBackground: (patch) =>
        update((p) => ({
          ...p,
          theme: {
            ...(p.theme ?? {}),
            background: { ...((p.theme?.background) ?? {}), ...patch },
          } as ThemeConfig,
        })),
      patchFooter: (patch) =>
        update((p) => ({ ...p, footer: { ...(p.footer ?? {}), ...patch } })),
      patchSection: (si, patch) =>
        update((p) => ({
          ...p,
          sections: p.sections.map((s, i) => (i === si ? { ...s, ...patch } : s)),
        })),
      patchBlock: (si, bi, patch) =>
        update((p) => ({
          ...p,
          sections: p.sections.map((s, i) =>
            i === si
              ? {
                  ...s,
                  blocks: s.blocks.map((b, j) =>
                    j === bi ? ({ ...b, ...patch } as EditBlock) : b,
                  ),
                }
              : s,
          ),
        })),
      addSection: () => update((p) => ({ ...p, sections: [...p.sections, newSection()] })),
      removeSection: (si) => {
        update((p) => ({ ...p, sections: p.sections.filter((_, i) => i !== si) }));
        setSelection(null);
      },
      addBlock: (si, type) =>
        update((p) => ({
          ...p,
          sections: p.sections.map((s, i) =>
            i === si ? { ...s, blocks: [...s.blocks, newBlock(type)] } : s,
          ),
        })),
      removeBlock: (si, bi) => {
        update((p) => ({
          ...p,
          sections: p.sections.map((s, i) =>
            i === si ? { ...s, blocks: s.blocks.filter((_, j) => j !== bi) } : s,
          ),
        }));
        setSelection(null);
      },
      moveSection: (from, to) =>
        update((p) => ({ ...p, sections: arrayMove(p.sections, from, to) })),
      moveBlock: (si, from, to) =>
        update((p) => ({
          ...p,
          sections: p.sections.map((s, i) =>
            i === si ? { ...s, blocks: arrayMove(s.blocks, from, to) } : s,
          ),
        })),
    };
  }, [update]);

  const onSave = useCallback(async () => {
    setStatus("saving");
    setError("");
    const result = await saveConfig(stripIds(config) as SiteConfig);
    if (result.ok) {
      setStatus("saved");
      setDirty(false);
    } else {
      setStatus("error");
      setError(result.error);
    }
  }, [config]);

  const navBtn = (kind: "profile" | "theme" | "seo" | "footer", label: string) => (
    <button
      className={`bld-tab ${selection?.kind === kind ? "bld-tab--active" : ""}`}
      onClick={() => setSelection({ kind } as Selection)}
    >
      {label}
    </button>
  );

  return (
    <div className="bld">
      <header className="bld-topbar">
        <span className="bld-brand">Mako</span>
        <nav className="bld-tabs">
          {navBtn("profile", "Profile")}
          {navBtn("theme", "Theme")}
          {navBtn("seo", "SEO")}
          {navBtn("footer", "Footer")}
        </nav>
        <div className="bld-topbar__right">
          <span className="bld-status">
            {status === "saving" ? "Saving..." : status === "saved" ? "Saved" : dirty ? "Unsaved changes" : ""}
          </span>
          <button className="bld-btn bld-btn--primary" onClick={onSave} disabled={status === "saving" || !dirty}>
            Save
          </button>
          <a className="bld-btn" href="/" target="_blank" rel="noreferrer">
            View
          </a>
          <form action={logout}>
            <button className="bld-btn" type="submit">
              Log out
            </button>
          </form>
        </div>
      </header>

      {status === "error" ? <div className="bld-error">Save failed: {error}</div> : null}

      <div className="bld-body">
        <div className="bld-canvas-wrap">
          <Canvas config={config} selection={selection} api={api} icon={iconLookup} />
        </div>
        <aside className="bld-inspector">
          <Inspector config={config} selection={selection} api={api} icon={iconLookup} />
        </aside>
      </div>
      <IconDatalist />
    </div>
  );
}
