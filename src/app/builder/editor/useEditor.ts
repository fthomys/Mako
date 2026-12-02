"use client";

import { useCallback, useMemo, useRef, useState } from "react";
import { arrayMove } from "@dnd-kit/sortable";
import type { SiteConfig, ProfileConfig, SeoConfig, ThemeConfig, FooterConfig, BackgroundConfig, StatsConfig } from "@/lib/types";
import { newSection, uid, withIds, type EditBlock, type EditConfig, type EditSection } from "../types";

interface BlockLocation {
  bi: number;
  section: EditSection;
  block: EditBlock;
}

function locate(config: EditConfig, blockId: string): BlockLocation | null {
  for (const section of config.sections) {
    const bi = section.blocks.findIndex((b) => b.id === blockId);
    if (bi !== -1) return { bi, section, block: section.blocks[bi] };
  }
  return null;
}

type Removed =
  | { kind: "block"; block: EditBlock; sectionId: string; index: number }
  | { kind: "section"; section: EditSection; index: number };

export function useEditor(initial: SiteConfig) {
  const [config, setConfig] = useState<EditConfig>(() => withIds(initial));
  const [dirty, setDirty] = useState(false);
  const revision = useRef(0);
  const lastRemoved = useRef<Removed | null>(null);

  const update = useCallback((fn: (prev: EditConfig) => EditConfig) => {
    revision.current += 1;
    setConfig(fn);
    setDirty(true);
  }, []);

  const mapSections = useCallback(
    (fn: (s: EditSection) => EditSection) => update((p) => ({ ...p, sections: p.sections.map(fn) })),
    [update],
  );

  const actions = useMemo(
    () => ({
      patchProfile: (patch: Partial<ProfileConfig>) => update((p) => ({ ...p, profile: { ...p.profile, ...patch } })),
      patchSeo: (patch: Partial<SeoConfig>) => update((p) => ({ ...p, seo: { ...p.seo, ...patch } })),
      patchTheme: (patch: Partial<ThemeConfig>) => update((p) => ({ ...p, theme: { ...p.theme, ...patch } })),
      patchBackground: (patch: Partial<BackgroundConfig>) =>
        update((p) => ({ ...p, theme: { ...p.theme, background: { ...p.theme?.background, ...patch } } })),
      patchFooter: (patch: Partial<FooterConfig>) => update((p) => ({ ...p, footer: { ...p.footer, ...patch } })),
      patchStats: (patch: Partial<StatsConfig>) => update((p) => ({ ...p, stats: { ...p.stats, ...patch } })),

      addSection: (title = "") => {
        const section = newSection(title);
        update((p) => ({ ...p, sections: [...p.sections, section] }));
        return section._id;
      },
      patchSection: (id: string, patch: Partial<EditSection>) =>
        mapSections((s) => (s._id === id ? { ...s, ...patch } : s)),
      removeSection: (id: string) =>
        update((p) => {
          const index = p.sections.findIndex((s) => s._id === id);
          if (index === -1) return p;
          lastRemoved.current = { kind: "section", section: p.sections[index], index };
          return { ...p, sections: p.sections.filter((s) => s._id !== id) };
        }),
      moveSection: (from: number, to: number) => update((p) => ({ ...p, sections: arrayMove(p.sections, from, to) })),

      /** Appends to the given section, creating a first section if the page has none. */
      addBlock: (sectionId: string | null, block: EditBlock) =>
        update((p) => {
          if (p.sections.length === 0 || !p.sections.some((s) => s._id === sectionId)) {
            const [first, ...rest] = p.sections.length ? p.sections : [newSection()];
            return { ...p, sections: [{ ...first, blocks: [...first.blocks, block] }, ...rest] };
          }
          return {
            ...p,
            sections: p.sections.map((s) => (s._id === sectionId ? { ...s, blocks: [...s.blocks, block] } : s)),
          };
        }),
      patchBlock: (id: string, patch: Record<string, unknown>) =>
        mapSections((s) =>
          s.blocks.some((b) => b.id === id)
            ? { ...s, blocks: s.blocks.map((b) => (b.id === id ? ({ ...b, ...patch } as EditBlock) : b)) }
            : s,
        ),
      removeBlock: (id: string) =>
        update((p) => {
          const loc = locate(p, id);
          if (!loc) return p;
          lastRemoved.current = { kind: "block", block: loc.block, sectionId: loc.section._id, index: loc.bi };
          return {
            ...p,
            sections: p.sections.map((s) => (s === loc.section ? { ...s, blocks: s.blocks.filter((b) => b.id !== id) } : s)),
          };
        }),
      duplicateBlock: (id: string) => {
        const copyId = uid();
        update((p) => {
          const loc = locate(p, id);
          if (!loc) return p;
          const copy: EditBlock = { ...structuredClone(loc.block), id: copyId };
          // A copy is a new block: its clicks are counted separately.
          if (copy.type === "iconRow") copy.items = copy.items.map((it) => ({ ...it, id: uid() }));
          const blocks = [...loc.section.blocks];
          blocks.splice(loc.bi + 1, 0, copy);
          return { ...p, sections: p.sections.map((s) => (s === loc.section ? { ...s, blocks } : s)) };
        });
        return copyId;
      },
      moveBlock: (sectionId: string, from: number, to: number) =>
        mapSections((s) => (s._id === sectionId ? { ...s, blocks: arrayMove(s.blocks, from, to) } : s)),
      moveBlockToSection: (id: string, targetId: string) =>
        update((p) => {
          const loc = locate(p, id);
          if (!loc || loc.section._id === targetId) return p;
          return {
            ...p,
            sections: p.sections.map((s) => {
              if (s === loc.section) return { ...s, blocks: s.blocks.filter((b) => b.id !== id) };
              if (s._id === targetId) return { ...s, blocks: [...s.blocks, loc.block] };
              return s;
            }),
          };
        }),

      /** Puts back the last deleted block or section where it was. */
      undoRemove: () => {
        const removed = lastRemoved.current;
        if (!removed) return;
        lastRemoved.current = null;
        update((p) => {
          if (removed.kind === "section") {
            const sections = [...p.sections];
            sections.splice(Math.min(removed.index, sections.length), 0, removed.section);
            return { ...p, sections };
          }
          const target = p.sections.find((s) => s._id === removed.sectionId) ?? p.sections[0];
          if (!target) return { ...p, sections: [{ ...newSection(), blocks: [removed.block] }] };
          return {
            ...p,
            sections: p.sections.map((s) => {
              if (s !== target) return s;
              const blocks = [...s.blocks];
              blocks.splice(Math.min(removed.index, blocks.length), 0, removed.block);
              return { ...s, blocks };
            }),
          };
        });
      },
    }),
    [update, mapSections],
  );

  /** Call before saving; pass the result to markSaved so edits made during the save stay unsaved. */
  const snapshot = useCallback(() => revision.current, []);
  const markSaved = useCallback((rev: number) => {
    if (rev === revision.current) setDirty(false);
  }, []);

  return { config, dirty, actions, snapshot, markSaved };
}

export type EditorActions = ReturnType<typeof useEditor>["actions"];
