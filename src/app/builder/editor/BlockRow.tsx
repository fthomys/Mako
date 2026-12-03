"use client";

import { memo, type CSSProperties } from "react";
import { useSortable } from "@dnd-kit/sortable";
import { CSS } from "@dnd-kit/utilities";
import { IconGlyph } from "@/components/IconGlyph";
import { blockIssue, scheduleState } from "@/lib/blocks";
import { plural } from "@/lib/format";
import { blockMeta, blockTitle, sectionLabel, type EditBlock, type EditSection } from "../types";
import type { EditorActions } from "./useEditor";
import { BlockFields, ScheduleFields } from "./BlockFields";
import { formatWhen, useHydrated } from "./dates";
import { SelectInput, Switch, type IconMap } from "./fields";
import { ChevronGlyph, GripGlyph, TypeGlyph, WarnGlyph } from "./glyphs";

interface Props {
  block: EditBlock;
  sectionId: string;
  /** Only the open row needs the list, for its "Section" field; closed rows skip re-rendering. */
  sections?: EditSection[];
  open: boolean;
  onToggle: (id: string) => void;
  onDelete: (id: string, title: string) => void;
  onDuplicate: (id: string) => void;
  actions: EditorActions;
  icons: IconMap;
  /** Clicks in the last 30 days, when stats are on and loaded. */
  clicks?: number;
}

function leadingIcon(block: EditBlock, icons: IconMap) {
  const name = block.type === "link" || block.type === "button" ? block.icon : undefined;
  const data = name ? icons[name] : null;
  return data ? <IconGlyph data={data} size={18} /> : <TypeGlyph type={block.type} />;
}

function ScheduleNote({ block }: { block: EditBlock }) {
  const hydrated = useHydrated();
  if (!hydrated) return null;
  const state = scheduleState(block);
  if (state === "upcoming") return <span className="b-row__state">Scheduled: appears {formatWhen(block.showFrom)}</span>;
  if (state === "ended") return <span className="b-row__issue">Ended {formatWhen(block.showUntil)}. Not shown on your page.</span>;
  if (state === "live" && block.showUntil) return <span className="b-row__state">Shown until {formatWhen(block.showUntil)}</span>;
  return null;
}

export const BlockRow = memo(function BlockRow({
  block,
  sectionId,
  sections,
  open,
  onToggle,
  onDelete,
  onDuplicate,
  actions,
  icons,
  clicks,
}: Props) {
  const { attributes, listeners, setNodeRef, setActivatorNodeRef, transform, transition, isDragging } = useSortable({
    id: block.id,
  });
  const style: CSSProperties = { transform: CSS.Translate.toString(transform), transition };
  const title = blockTitle(block);
  const issue = blockIssue(block);
  const panelId = `panel-${block.id}`;
  const patch = (p: Record<string, unknown>) => actions.patchBlock(block.id, p);

  return (
    <li
      ref={setNodeRef}
      id={`row-${block.id}`}
      style={style}
      className="b-row"
      data-open={open || undefined}
      data-hidden={block.hidden || undefined}
      data-dragging={isDragging || undefined}
    >
      <div className="b-row__head">
        <button
          ref={setActivatorNodeRef}
          type="button"
          className="b-grip"
          aria-label={`Reorder “${title}”`}
          {...attributes}
          {...listeners}
        >
          <GripGlyph />
        </button>

        <button type="button" className="b-row__toggle" aria-expanded={open} aria-controls={panelId} onClick={() => onToggle(block.id)}>
          <span className="b-row__icon">{leadingIcon(block, icons)}</span>
          <span className="b-row__text">
            <span className="b-row__title">{title}</span>
            <span className="b-row__meta">
              {clicks !== undefined ? `${clicks} ${plural(clicks, "click")} · ` : ""}
              {blockMeta(block)}
            </span>
            {block.hidden ? <span className="b-row__state">Hidden from your page</span> : <ScheduleNote block={block} />}
            {issue && !block.hidden ? (
              <span className="b-row__issue">
                <WarnGlyph /> {issue}. Not shown on your page.
              </span>
            ) : null}
          </span>
          <span className="b-row__chevron" aria-hidden="true">
            <ChevronGlyph />
          </span>
        </button>

        <Switch
          hideLabel
          label={`Show “${title}” on your page`}
          checked={!block.hidden}
          onChange={(on) => patch({ hidden: on ? undefined : true })}
        />
      </div>

      {open ? (
        <div id={panelId} className="b-row__panel">
          <BlockFields block={block} patch={patch} icons={icons} />
          <ScheduleFields block={block} patch={patch} />
          <div className="b-row__actions">
            {sections && sections.length > 1 ? (
              <SelectInput
                label="Section"
                value={sectionId}
                onChange={(target) => actions.moveBlockToSection(block.id, target)}
                options={sections.map((s, i) => ({ value: s._id, label: sectionLabel(s, i) }))}
              />
            ) : null}
            <div className="b-row__buttons">
              <button type="button" className="b-btn b-btn--quiet" onClick={() => onDuplicate(block.id)}>
                Duplicate
              </button>
              <button type="button" className="b-btn b-btn--quiet b-btn--danger" onClick={() => onDelete(block.id, title)}>
                Delete
              </button>
            </div>
          </div>
        </div>
      ) : null}
    </li>
  );
});
