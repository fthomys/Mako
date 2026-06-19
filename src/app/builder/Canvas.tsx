"use client";

import type { CSSProperties } from "react";
import {
  DndContext,
  closestCenter,
  PointerSensor,
  useSensor,
  useSensors,
  type DragEndEvent,
} from "@dnd-kit/core";
import {
  SortableContext,
  verticalListSortingStrategy,
  useSortable,
} from "@dnd-kit/sortable";
import { CSS } from "@dnd-kit/utilities";
import type { IconData } from "@/lib/icons";
import { resolveTheme, themeToVars, sanitizeCss, type ResolvedTheme } from "@/lib/theme";
import { BlockPreview } from "./BlockPreview";
import { BLOCK_TYPES, type BuilderApi, type EditConfig, type EditSection, type Selection } from "./types";

type IconLookup = (name: string) => IconData | null;

interface CanvasProps {
  config: EditConfig;
  selection: Selection;
  api: BuilderApi;
  icon: IconLookup;
}

function backgroundStyle(resolved: ResolvedTheme): CSSProperties {
  const { background, backgroundImage } = resolved;
  if (background === "image" && backgroundImage) {
    return { backgroundImage: `url("${backgroundImage}")`, backgroundSize: "cover", backgroundPosition: "center" };
  }
  if (background === "dots") {
    return {
      backgroundImage: "radial-gradient(var(--mako-pattern-color) 1px, transparent 1px)",
      backgroundSize: "22px 22px",
    };
  }
  if (background === "grid") {
    return {
      backgroundImage:
        "linear-gradient(var(--mako-pattern-color) 1px, transparent 1px), linear-gradient(90deg, var(--mako-pattern-color) 1px, transparent 1px)",
      backgroundSize: "34px 34px",
    };
  }
  return {};
}

export function Canvas({ config, selection, api, icon }: CanvasProps) {
  const sensors = useSensors(useSensor(PointerSensor, { activationConstraint: { distance: 5 } }));
  const brandColors = config.theme?.brandColors === true;
  const resolved = resolveTheme(config.theme);
  const vars = themeToVars(resolved) as CSSProperties;
  const sectionIds = config.sections.map((s) => s._id);

  const onDragEnd = (e: DragEndEvent) => {
    const { active, over } = e;
    if (!over || active.id === over.id) return;
    const from = sectionIds.indexOf(String(active.id));
    const to = sectionIds.indexOf(String(over.id));
    if (from !== -1 && to !== -1) api.moveSection(from, to);
  };

  const isProfileSel = selection?.kind === "profile";

  return (
    <div
      className="bld-canvas"
      style={{ ...vars, ...backgroundStyle(resolved), backgroundColor: "var(--mako-bg)", color: "var(--mako-fg)", fontFamily: "var(--mako-font-body)" }}
    >
      {config.theme?.customCss ? (
        <style dangerouslySetInnerHTML={{ __html: sanitizeCss(config.theme.customCss) }} />
      ) : null}
      <div className="bld-canvas__inner">
        <header
          className={`mako-profile bld-selectable ${isProfileSel ? "bld-sel" : ""}`}
          onClick={() => api.select({ kind: "profile" })}
        >
          {config.profile.avatar ? (
            /* eslint-disable-next-line @next/next/no-img-element */
            <img className="mako-avatar" src={config.profile.avatar} alt="" width={88} height={88} />
          ) : (
            <div className="mako-avatar bld-avatar-empty" aria-hidden="true" />
          )}
          {config.profile.tagline ? <p className="mako-profile__tagline">{config.profile.tagline}</p> : null}
          <h1 className="mako-profile__name">{config.profile.name || "Your name"}</h1>
          {config.profile.bio ? <p className="mako-profile__bio">{config.profile.bio}</p> : null}
        </header>

        <DndContext sensors={sensors} collisionDetection={closestCenter} onDragEnd={onDragEnd}>
          <SortableContext items={sectionIds} strategy={verticalListSortingStrategy}>
            {config.sections.map((section, si) => (
              <SectionView
                key={section._id}
                section={section}
                si={si}
                selection={selection}
                api={api}
                icon={icon}
                brandColors={brandColors}
              />
            ))}
          </SortableContext>
        </DndContext>

        <button className="bld-add" onClick={() => api.addSection()}>
          + Add section
        </button>
      </div>
    </div>
  );
}

function SectionView({
  section,
  si,
  selection,
  api,
  icon,
  brandColors,
}: {
  section: EditSection;
  si: number;
  selection: Selection;
  api: BuilderApi;
  icon: IconLookup;
  brandColors: boolean;
}) {
  const { attributes, listeners, setNodeRef, transform, transition, isDragging } = useSortable({ id: section._id });
  const blockSensors = useSensors(useSensor(PointerSensor, { activationConstraint: { distance: 5 } }));
  const blockIds = section.blocks.map((b) => b._id);
  const layout = section.layout === "grid" || section.layout === "row" ? section.layout : "stack";
  const selected = selection?.kind === "section" && selection.si === si;

  const style: CSSProperties = {
    transform: CSS.Transform.toString(transform),
    transition,
    opacity: isDragging ? 0.5 : 1,
  };

  const onBlockDragEnd = (e: DragEndEvent) => {
    const { active, over } = e;
    if (!over || active.id === over.id) return;
    const from = blockIds.indexOf(String(active.id));
    const to = blockIds.indexOf(String(over.id));
    if (from !== -1 && to !== -1) api.moveBlock(si, from, to);
  };

  return (
    <section ref={setNodeRef} style={style} className={`mako-section bld-section ${selected ? "bld-sel" : ""}`}>
      <div className="bld-section__bar">
        <button className="bld-handle" {...attributes} {...listeners} title="Drag section" aria-label="Drag section">
          ⠿
        </button>
        <button
          className="bld-section__title-btn"
          onClick={() => api.select({ kind: "section", si })}
        >
          {section.title || <span className="bld-muted">untitled section</span>}
        </button>
      </div>

      <DndContext sensors={blockSensors} collisionDetection={closestCenter} onDragEnd={onBlockDragEnd}>
        <SortableContext items={blockIds} strategy={verticalListSortingStrategy}>
          <div className={`mako-blocks mako-blocks--${layout}`}>
            {section.blocks.map((block, bi) => (
              <SortableBlock
                key={block._id}
                id={block._id}
                selected={selection?.kind === "block" && selection.si === si && selection.bi === bi}
                onSelect={() => api.select({ kind: "block", si, bi })}
              >
                <BlockPreview block={block} icon={icon} brandColors={brandColors} />
              </SortableBlock>
            ))}
          </div>
        </SortableContext>
      </DndContext>

      <div className="bld-palette">
        {BLOCK_TYPES.map((b) => (
          <button key={b.type} className="bld-chip" onClick={() => api.addBlock(si, b.type)}>
            + {b.label}
          </button>
        ))}
      </div>
    </section>
  );
}

function SortableBlock({
  id,
  selected,
  onSelect,
  children,
}: {
  id: string;
  selected: boolean;
  onSelect: () => void;
  children: React.ReactNode;
}) {
  const { attributes, listeners, setNodeRef, transform, transition, isDragging } = useSortable({ id });
  const style: CSSProperties = {
    transform: CSS.Transform.toString(transform),
    transition,
    opacity: isDragging ? 0.5 : 1,
  };
  return (
    <div ref={setNodeRef} style={style} className={`bld-block ${selected ? "bld-sel" : ""}`}>
      <button className="bld-handle bld-handle--block" {...attributes} {...listeners} title="Drag block" aria-label="Drag block">
        ⠿
      </button>
      <div className="bld-block__body" onClick={onSelect}>
        {children}
      </div>
    </div>
  );
}
