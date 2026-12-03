"use client";

import { useCallback, useId, useState, type CSSProperties, type Dispatch, type Ref, type SetStateAction } from "react";
import {
  DndContext,
  KeyboardSensor,
  PointerSensor,
  closestCenter,
  useSensor,
  useSensors,
  type Announcements,
  type DragEndEvent,
  type UniqueIdentifier,
} from "@dnd-kit/core";
import { SortableContext, sortableKeyboardCoordinates, useSortable, verticalListSortingStrategy } from "@dnd-kit/sortable";
import { CSS } from "@dnd-kit/utilities";
import { clickIds } from "@/lib/blocks";
import { iconFromUrl, normalizeUrl, safeHref } from "@/lib/url";
import {
  BLOCK_TYPES,
  blockTitle,
  newBlock,
  sectionLabel,
  uid,
  type BlockType,
  type EditBlock,
  type EditConfig,
  type EditSection,
} from "../types";
import type { EditorActions } from "./useEditor";
import { BlockRow } from "./BlockRow";
import { AssetInput, TextArea, TextInput, type IconMap } from "./fields";
import { GripGlyph } from "./glyphs";

interface Props {
  config: EditConfig;
  actions: EditorActions;
  icons: IconMap;
  openId: string | null;
  setOpenId: Dispatch<SetStateAction<string | null>>;
  /** Ask the editor to scroll to (and optionally focus) a row after it renders. */
  reveal: (id: string, focus: boolean) => void;
  onRemoved: (message: string) => void;
  lookupIcon: (name: string) => Promise<string | undefined>;
  nameRef: Ref<HTMLInputElement>;
  announce: (message: string) => void;
  /** Clicks per block or icon id over the last 30 days; null while loading or when stats are off. */
  clicks: Record<string, number> | null;
}

/** Clicks for a row, or undefined for blocks that have nothing to click. */
function clicksFor(block: EditBlock, clicks: Record<string, number> | null): number | undefined {
  const ids = clickIds(block);
  return clicks && ids.length > 0 ? ids.reduce((sum, id) => sum + (clicks[id] ?? 0), 0) : undefined;
}

/** Row callbacks that take the block id, so every row gets the same functions and memo holds. */
interface RowHandlers {
  onToggle: (id: string) => void;
  onDelete: (id: string, title: string) => void;
  onDuplicate: (id: string) => void;
}

const LAYOUTS = [
  { value: "stack", label: "List" },
  { value: "grid", label: "Grid" },
  { value: "row", label: "Row" },
];

const INSTRUCTIONS = {
  draggable:
    "To reorder, press Space or Enter to pick up, use the arrow keys to move, and press Space or Enter again to drop. Escape cancels.",
};

function useSortSensors() {
  return useSensors(
    useSensor(PointerSensor, { activationConstraint: { distance: 5 } }),
    useSensor(KeyboardSensor, { coordinateGetter: sortableKeyboardCoordinates }),
  );
}

function announcementsFor(name: (id: UniqueIdentifier) => string, ids: UniqueIdentifier[]): Announcements {
  const pos = (id: UniqueIdentifier) => ids.indexOf(id) + 1;
  return {
    onDragStart: ({ active }) => `Picked up ${name(active.id)}.`,
    onDragOver: ({ active, over }) =>
      over ? `${name(active.id)} moved to position ${pos(over.id)} of ${ids.length}.` : `${name(active.id)} is outside the list.`,
    onDragEnd: ({ active, over }) =>
      over ? `Dropped ${name(active.id)} at position ${pos(over.id)} of ${ids.length}.` : `Dropped ${name(active.id)}.`,
    onDragCancel: ({ active }) => `Cancelled. ${name(active.id)} is back where it was.`,
  };
}

export function PageTab(props: Props) {
  const { config, actions, nameRef, setOpenId, reveal, onRemoved } = props;
  const sensors = useSortSensors();
  const sectionIds = config.sections.map((s) => s._id);
  const sectionName = (id: UniqueIdentifier) => {
    const i = sectionIds.indexOf(String(id));
    return `section “${sectionLabel(config.sections[i] ?? {}, i)}”`;
  };

  const onToggle = useCallback((id: string) => setOpenId((open) => (open === id ? null : id)), [setOpenId]);
  const onDuplicate = useCallback(
    (id: string) => {
      const copy = actions.duplicateBlock(id);
      setOpenId(copy);
      reveal(copy, true);
    },
    [actions, setOpenId, reveal],
  );
  const onDelete = useCallback(
    (id: string, title: string) => {
      actions.removeBlock(id);
      onRemoved(`Deleted “${title}”`);
    },
    [actions, onRemoved],
  );
  const handlers: RowHandlers = { onToggle, onDuplicate, onDelete };

  const onDragEnd = ({ active, over }: DragEndEvent) => {
    if (!over || active.id === over.id) return;
    actions.moveSection(sectionIds.indexOf(String(active.id)), sectionIds.indexOf(String(over.id)));
  };

  return (
    <div className="b-stack">
      <section className="b-panel" aria-labelledby="profile-h">
        <h2 id="profile-h" className="b-h2">
          Profile
        </h2>
        <div className="b-profile">
          <AssetInput round label="Photo" value={config.profile.avatar} onChange={(v) => actions.patchProfile({ avatar: v || undefined })} />
          <div className="b-profile__fields">
            <TextInput large label="Name" value={config.profile.name} onChange={(v) => actions.patchProfile({ name: v })} inputRef={nameRef} />
            <TextInput
              label="Tagline"
              value={config.profile.tagline}
              onChange={(v) => actions.patchProfile({ tagline: v || undefined })}
              hint="Optional. Shown small above your name."
            />
            <TextArea label="Bio" value={config.profile.bio} onChange={(v) => actions.patchProfile({ bio: v || undefined })} rows={3} />
          </div>
        </div>
      </section>

      <AddBar {...props} />

      <section className="b-panel b-panel--flush" aria-labelledby="blocks-h">
        <h2 id="blocks-h" className="b-h2">
          Links and blocks
        </h2>
        {config.sections.length === 0 ? (
          <p className="b-empty">Nothing on your page yet. Paste a URL above to add your first link.</p>
        ) : (
          <DndContext
            sensors={sensors}
            collisionDetection={closestCenter}
            onDragEnd={onDragEnd}
            accessibility={{ announcements: announcementsFor(sectionName, sectionIds), screenReaderInstructions: INSTRUCTIONS }}
          >
            <SortableContext items={sectionIds} strategy={verticalListSortingStrategy}>
              <ol className="b-sections">
                {config.sections.map((section, si) => (
                  <SectionGroup key={section._id} section={section} index={si} {...props} {...handlers} />
                ))}
              </ol>
            </SortableContext>
          </DndContext>
        )}
        <button type="button" className="b-btn b-btn--wide" onClick={() => actions.addSection()}>
          Add section
        </button>
      </section>
    </div>
  );
}

function AddBar({ config, actions, reveal, setOpenId, lookupIcon, announce }: Props) {
  const id = useId();
  const [url, setUrl] = useState("");
  const [error, setError] = useState("");
  const [target, setTarget] = useState<string>("");
  const [busy, setBusy] = useState(false);
  const sectionId = config.sections.some((s) => s._id === target) ? target : (config.sections[0]?._id ?? null);

  async function addLink(e: React.FormEvent) {
    e.preventDefault();
    const normalized = normalizeUrl(url);
    if (!normalized) {
      setError("Paste a URL first.");
      return;
    }
    if (!safeHref(normalized)) {
      setError("That does not look like a web address. Try something like https://example.com");
      return;
    }
    setBusy(true);
    const icon = iconFromUrl(normalized);
    const brandTitle = icon ? await lookupIcon(icon) : undefined;
    let host = normalized;
    try {
      host = new URL(normalized).hostname.replace(/^www\./, "") || normalized;
    } catch {}
    const label = brandTitle ?? (normalized.startsWith("mailto:") ? "Email" : normalized.startsWith("tel:") ? "Phone" : host);
    const block: EditBlock = { id: uid(), type: "link", label, url: normalized, ...(icon ? { icon } : {}) };
    actions.addBlock(sectionId, block);
    setBusy(false);
    setUrl("");
    setError("");
    setOpenId(block.id);
    reveal(block.id, false);
    announce(`Added link “${label}”.`);
  }

  function addOther(type: BlockType) {
    const block = newBlock(type);
    if (block.type === "contact") block.name = config.profile.name ?? "";
    actions.addBlock(sectionId, block);
    setOpenId(block.id);
    reveal(block.id, true);
  }

  return (
    <section className="b-panel" aria-labelledby="add-h">
      <h2 id="add-h" className="b-h2">
        Add
      </h2>
      <form className="b-add" onSubmit={addLink} noValidate>
        <label className="b-label" htmlFor={id}>
          Paste a link
        </label>
        <div className="b-add__row">
          <input
            id={id}
            className="b-input b-input--mono b-add__input"
            inputMode="url"
            placeholder="https://"
            autoComplete="off"
            spellCheck={false}
            autoCapitalize="off"
            value={url}
            onChange={(e) => {
              setUrl(e.target.value);
              if (error) setError("");
            }}
            aria-invalid={error ? true : undefined}
            aria-describedby={error ? `${id}-error` : `${id}-hint`}
          />
          <button type="submit" className="b-btn b-btn--strong" disabled={busy}>
            {busy ? "Adding…" : "Add link"}
          </button>
        </div>
        {error ? (
          <p id={`${id}-error`} className="b-error" role="alert">
            {error}
          </p>
        ) : (
          <p id={`${id}-hint`} className="b-hint">
            Mako fills in the title and icon for sites it knows, like GitHub or Spotify. Email addresses work too.
          </p>
        )}
        {config.sections.length > 1 ? (
          <div className="b-add__target">
            <label className="b-label b-label--minor" htmlFor={`${id}-section`}>
              Add to
            </label>
            <select
              id={`${id}-section`}
              className="b-input b-select b-select--compact"
              value={sectionId ?? ""}
              onChange={(e) => setTarget(e.target.value)}
            >
              {config.sections.map((s, i) => (
                <option key={s._id} value={s._id}>
                  {sectionLabel(s, i)}
                </option>
              ))}
            </select>
          </div>
        ) : null}
      </form>
      <div className="b-add__more" role="group" aria-label="Add another kind of block">
        {BLOCK_TYPES.filter((t) => t.type !== "link").map((t) => (
          <button key={t.type} type="button" className="b-chip" onClick={() => addOther(t.type)}>
            {t.label}
          </button>
        ))}
      </div>
    </section>
  );
}

function SectionGroup({
  section,
  index,
  config,
  actions,
  icons,
  openId,
  onRemoved,
  clicks,
  onToggle,
  onDelete,
  onDuplicate,
}: Props & RowHandlers & { section: EditSection; index: number }) {
  const { attributes, listeners, setNodeRef, setActivatorNodeRef, transform, transition, isDragging } = useSortable({
    id: section._id,
  });
  const sensors = useSortSensors();
  const blockIds = section.blocks.map((b) => b.id);
  const name = sectionLabel(section, index);
  const style: CSSProperties = { transform: CSS.Translate.toString(transform), transition };
  const blockName = (id: UniqueIdentifier) => {
    const b = section.blocks.find((x) => x.id === id);
    return b ? `“${blockTitle(b)}”` : "block";
  };

  const onDragEnd = ({ active, over }: DragEndEvent) => {
    if (!over || active.id === over.id) return;
    actions.moveBlock(section._id, blockIds.indexOf(String(active.id)), blockIds.indexOf(String(over.id)));
  };

  return (
    <li ref={setNodeRef} style={style} className="b-section" data-dragging={isDragging || undefined}>
      <div className="b-section__head">
        <button
          ref={setActivatorNodeRef}
          type="button"
          className="b-grip"
          aria-label={`Reorder section “${name}”`}
          {...attributes}
          {...listeners}
        >
          <GripGlyph />
        </button>
        <input
          className="b-section__title"
          value={section.title ?? ""}
          placeholder="Section title (optional)"
          aria-label={`Title of section ${index + 1}`}
          onChange={(e) => actions.patchSection(section._id, { title: e.target.value })}
        />
        <select
          className="b-input b-select b-select--compact"
          aria-label={`Layout of “${name}”`}
          value={section.layout ?? "stack"}
          onChange={(e) => actions.patchSection(section._id, { layout: e.target.value as EditSection["layout"] })}
        >
          {LAYOUTS.map((l) => (
            <option key={l.value} value={l.value}>
              {l.label}
            </option>
          ))}
        </select>
        <button
          type="button"
          className="b-btn b-btn--quiet b-btn--danger"
          aria-label={`Delete section “${name}”`}
          onClick={() => {
            actions.removeSection(section._id);
            onRemoved(`Deleted section “${name}”`);
          }}
        >
          Delete
        </button>
      </div>

      {section.blocks.length === 0 ? (
        <p className="b-empty b-empty--small">Empty sections are left off your page. Add a block or delete this section.</p>
      ) : (
        <DndContext
          sensors={sensors}
          collisionDetection={closestCenter}
          onDragEnd={onDragEnd}
          accessibility={{ announcements: announcementsFor(blockName, blockIds), screenReaderInstructions: INSTRUCTIONS }}
        >
          <SortableContext items={blockIds} strategy={verticalListSortingStrategy}>
            <ul className="b-rows">
              {section.blocks.map((block) => (
                <BlockRow
                  key={block.id}
                  block={block}
                  sectionId={section._id}
                  sections={openId === block.id ? config.sections : undefined}
                  open={openId === block.id}
                  onToggle={onToggle}
                  onDuplicate={onDuplicate}
                  onDelete={onDelete}
                  actions={actions}
                  icons={icons}
                  clicks={clicksFor(block, clicks)}
                />
              ))}
            </ul>
          </SortableContext>
        </DndContext>
      )}
    </li>
  );
}
