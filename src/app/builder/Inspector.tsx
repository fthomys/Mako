"use client";

import { useState } from "react";
import {
  TextField,
  TextArea,
  SelectField,
  CheckboxField,
  ColorField,
  AssetField,
  IconField,
  IconInput,
} from "./fields";
import { iconFromUrl } from "@/lib/url";
import type { IconData } from "@/lib/icons";
import type { BuilderApi, EditConfig, Selection, EditBlock } from "./types";

type IconLookup = (name: string) => IconData | null;

const FONTS = [
  "Montserrat",
  "Monaspace Krypton",
  "Monaspace Xenon",
  "IBM Plex Mono",
].map((f) => ({ value: f, label: f }));

const PRESETS = [
  "midnight",
  "paper",
  "terminal",
  "mono",
  "noir",
  "sandstone",
  "ember",
  "moss",
  "custom",
].map((p) => ({ value: p, label: p }));

const COLOR_FIELDS: Array<{ key: string; label: string }> = [
  { key: "bg", label: "Background" },
  { key: "bgElev", label: "Surface" },
  { key: "fg", label: "Text" },
  { key: "fgMuted", label: "Muted text" },
  { key: "border", label: "Border" },
  { key: "accent", label: "Accent" },
  { key: "accentFg", label: "Accent text" },
];

const CSS_CLASSES: Array<[string, string]> = [
  [".mako-shell", "full-page wrapper"],
  [".mako-main", "centered content column (max-width)"],
  [".mako-profile", "profile header (avatar + name + bio)"],
  [".mako-avatar", "avatar image"],
  [".mako-profile__tagline", "small label above the name"],
  [".mako-profile__name", "display name (h1)"],
  [".mako-profile__bio", "bio text"],
  [".mako-section", "a section"],
  [".mako-section__title", "section header label"],
  [".mako-blocks--stack / --grid / --row", "block layout containers"],
  [".mako-link", "link row (whole tappable card)"],
  [".mako-link__icon / __label / __desc / __arrow", "link parts"],
  [".mako-iconrow", "icon row list"],
  [".mako-iconbtn", "single icon button"],
  [".mako-btn", "button"],
  [".mako-btn--solid / --outline / --ghost", "button variants"],
  [".mako-heading", "heading block"],
  [".mako-text", "text block"],
  [".mako-divider", "divider rule"],
  [".mako-image / .mako-image__img / __caption", "image block"],
  [".mako-embed / .mako-embed__frame", "embed (iframe wrapper)"],
  [".mako-footer / .mako-footer__links / __credit", "footer"],
];

const CSS_VARS = [
  "--mako-bg",
  "--mako-bg-elev",
  "--mako-bg-hover",
  "--mako-fg",
  "--mako-fg-muted",
  "--mako-border",
  "--mako-border-strong",
  "--mako-accent",
  "--mako-accent-fg",
  "--mako-ring",
  "--mako-radius",
  "--mako-font-body",
  "--mako-font-display",
];

function CssReference() {
  return (
    <details className="bld-cssref">
      <summary>CSS reference (classes &amp; variables)</summary>
      <div className="bld-cssref__body">
        <p className="bld-cssref__h">Classes</p>
        <dl>
          {CSS_CLASSES.map(([sel, desc]) => (
            <div className="bld-cssref__row" key={sel}>
              <code>{sel}</code>
              <span>{desc}</span>
            </div>
          ))}
        </dl>
        <p className="bld-cssref__h">CSS variables (read or override)</p>
        <div className="bld-cssref__vars">
          {CSS_VARS.map((v) => (
            <code key={v}>{v}</code>
          ))}
        </div>
        <p className="bld-cssref__note">
          Variables are set on the page root, so e.g. <code>.mako-link {"{"} border-radius: 20px {"}"}</code> or{" "}
          <code>{":root { --mako-accent: #ff5500 }"}</code> both work.
        </p>
      </div>
    </details>
  );
}
const BACKGROUNDS = ["solid", "grid", "dots", "image"].map((b) => ({ value: b, label: b }));
const LAYOUTS = ["stack", "grid", "row"].map((l) => ({ value: l, label: l }));

export function Inspector({
  config,
  selection,
  api,
  icon,
}: {
  config: EditConfig;
  selection: Selection;
  api: BuilderApi;
  icon: IconLookup;
}) {
  if (!selection) {
    return <p className="bld-hint">Select something on the canvas to edit it.</p>;
  }

  if (selection.kind === "profile") {
    const p = config.profile;
    return (
      <div className="bld-panel">
        <h3 className="bld-panel__title">Profile</h3>
        <TextField label="Name" value={p.name} onChange={(v) => api.patchProfile({ name: v })} />
        <TextField
          label="Tagline"
          value={p.tagline}
          onChange={(v) => api.patchProfile({ tagline: v })}
          placeholder="Small label above the name"
        />
        <TextArea label="Bio" value={p.bio} onChange={(v) => api.patchProfile({ bio: v })} />
        <AssetField label="Avatar" value={p.avatar} onChange={(v) => api.patchProfile({ avatar: v })} />
      </div>
    );
  }

  if (selection.kind === "theme") {
    return <ThemePanel config={config} api={api} />;
  }

  if (selection.kind === "seo") {
    const s = config.seo ?? {};
    return (
      <div className="bld-panel">
        <h3 className="bld-panel__title">SEO</h3>
        <TextField label="Title" value={s.title} onChange={(v) => api.patchSeo({ title: v })} />
        <TextArea label="Description" value={s.description} onChange={(v) => api.patchSeo({ description: v })} />
        <TextField label="OG image URL" value={s.ogImage} onChange={(v) => api.patchSeo({ ogImage: v })} />
        <TextField label="Canonical URL" value={s.url} onChange={(v) => api.patchSeo({ url: v })} placeholder="https://links.example.com" />
      </div>
    );
  }

  if (selection.kind === "footer") {
    const f = config.footer ?? {};
    return (
      <div className="bld-panel">
        <h3 className="bld-panel__title">Footer</h3>
        <CheckboxField label="Show 'Built with Mako' credit" checked={f.credit !== false} onChange={(v) => api.patchFooter({ credit: v })} />
        <TextField label="Text" value={f.text} onChange={(v) => api.patchFooter({ text: v })} />
        <LinksEditor
          links={f.links ?? []}
          onChange={(links) => api.patchFooter({ links })}
        />
      </div>
    );
  }

  if (selection.kind === "section") {
    const s = config.sections[selection.si];
    if (!s) return null;
    return (
      <div className="bld-panel">
        <h3 className="bld-panel__title">Section</h3>
        <TextField label="Title" value={s.title} onChange={(v) => api.patchSection(selection.si, { title: v })} placeholder="Optional header" />
        <SelectField label="Layout" value={s.layout} onChange={(v) => api.patchSection(selection.si, { layout: v as never })} options={LAYOUTS} />
        <button className="bld-btn bld-btn--danger" onClick={() => api.removeSection(selection.si)}>
          Delete section
        </button>
      </div>
    );
  }

  const section = config.sections[selection.si];
  const block = section?.blocks[selection.bi];
  if (!block) return null;
  return (
    <div className="bld-panel">
      <h3 className="bld-panel__title">{block.type} block</h3>
      <BlockFields block={block} si={selection.si} bi={selection.bi} api={api} icon={icon} />
      <button className="bld-btn bld-btn--danger" onClick={() => api.removeBlock(selection.si, selection.bi)}>
        Delete block
      </button>
    </div>
  );
}

function BlockFields({
  block,
  si,
  bi,
  api,
  icon,
}: {
  block: EditBlock;
  si: number;
  bi: number;
  api: BuilderApi;
  icon: IconLookup;
}) {
  const patch = (p: Record<string, unknown>) => api.patchBlock(si, bi, p);

  const urlPatch = (v: string, hasIcon: boolean) => {
    if (hasIcon) return { url: v };
    const detected = iconFromUrl(v);
    return detected ? { url: v, icon: detected } : { url: v };
  };

  switch (block.type) {
    case "link":
      return (
        <>
          <TextField label="Label" value={block.label} onChange={(v) => patch({ label: v })} />
          <TextField label="URL" value={block.url} onChange={(v) => patch(urlPatch(v, !!block.icon))} />
          <IconField label="Icon" value={block.icon} onChange={(v) => patch({ icon: v })} icon={icon} />
          <TextField label="Description" value={block.description} onChange={(v) => patch({ description: v })} />
        </>
      );
    case "button":
      return (
        <>
          <TextField label="Label" value={block.label} onChange={(v) => patch({ label: v })} />
          <TextField label="URL" value={block.url} onChange={(v) => patch(urlPatch(v, !!block.icon))} />
          <SelectField label="Variant" value={block.variant} onChange={(v) => patch({ variant: v })} options={[
            { value: "solid", label: "solid" },
            { value: "outline", label: "outline" },
            { value: "ghost", label: "ghost" },
          ]} />
          <IconField label="Icon" value={block.icon} onChange={(v) => patch({ icon: v })} icon={icon} />
        </>
      );
    case "heading":
      return (
        <>
          <TextField label="Text" value={block.text} onChange={(v) => patch({ text: v })} />
          <SelectField label="Level" value={String(block.level ?? 2)} onChange={(v) => patch({ level: Number(v) })} options={[
            { value: "2", label: "H2" },
            { value: "3", label: "H3" },
            { value: "4", label: "H4" },
          ]} />
        </>
      );
    case "text":
      return <TextArea label="Content" value={block.content} onChange={(v) => patch({ content: v })} rows={5} />;
    case "image":
      return (
        <>
          <AssetField label="Image" value={block.src} onChange={(v) => patch({ src: v })} />
          <TextField label="Alt text" value={block.alt} onChange={(v) => patch({ alt: v })} />
          <TextField label="Link (optional)" value={block.href} onChange={(v) => patch({ href: v })} />
          <TextField label="Caption" value={block.caption} onChange={(v) => patch({ caption: v })} />
        </>
      );
    case "embed":
      return (
        <>
          <SelectField label="Provider" value={block.provider} onChange={(v) => patch({ provider: v })} options={[
            { value: "youtube", label: "YouTube" },
            { value: "spotify", label: "Spotify" },
          ]} />
          <TextField label="URL" value={block.url} onChange={(v) => patch({ url: v })} placeholder="paste a normal share URL" />
          <TextField label="Title" value={block.title} onChange={(v) => patch({ title: v })} />
        </>
      );
    case "iconRow":
      return (
        <ItemsEditor
          items={block.items ?? []}
          onChange={(items) => patch({ items })}
          icon={icon}
        />
      );
    case "divider":
    default:
      return <p className="bld-hint">No options.</p>;
  }
}

function ItemsEditor({
  items,
  onChange,
  icon,
}: {
  items: Array<{ icon: string; url: string; label?: string }>;
  onChange: (items: Array<{ icon: string; url: string; label?: string }>) => void;
  icon: IconLookup;
}) {
  const set = (i: number, patch: Partial<{ icon: string; url: string; label: string }>) =>
    onChange(items.map((it, idx) => (idx === i ? { ...it, ...patch } : it)));

  const setUrl = (i: number, v: string) => {
    const detected = items[i].icon ? undefined : iconFromUrl(v);
    set(i, detected ? { url: v, icon: detected } : { url: v });
  };
  return (
    <div className="bld-items">
      <span className="bld-field__label">Icons (preview shows if the name resolves)</span>
      {items.map((it, i) => (
        <div className="bld-item bld-item--icon" key={i}>
          <IconInput value={it.icon} onChange={(v) => set(i, { icon: v })} icon={icon} />
          <input className="bld-input" value={it.url} placeholder="url" onChange={(e) => setUrl(i, e.target.value)} />
          <button className="bld-btn bld-btn--icon" title="Remove" onClick={() => onChange(items.filter((_, idx) => idx !== i))}>
            ×
          </button>
        </div>
      ))}
      <button className="bld-btn" onClick={() => onChange([...items, { icon: "", url: "https://" }])}>
        Add icon
      </button>
    </div>
  );
}

function ThemePanel({ config, api }: { config: EditConfig; api: BuilderApi }) {
  const t = config.theme ?? {};
  const bg = t.background ?? {};
  const colors = (t.colors ?? {}) as Record<string, string | undefined>;
  const [showColors, setShowColors] = useState(Object.values(colors).some((v) => v));
  const [showCss, setShowCss] = useState(Boolean(t.customCss));

  const setColor = (key: string, v: string) =>
    api.patchTheme({ colors: { ...colors, [key]: v || undefined } });

  const toggleColors = (on: boolean) => {
    setShowColors(on);
    if (!on) api.patchTheme({ colors: undefined });
  };

  const toggleCss = (on: boolean) => {
    setShowCss(on);
    if (!on) api.patchTheme({ customCss: undefined });
  };

  return (
    <div className="bld-panel">
      <h3 className="bld-panel__title">Theme</h3>
      <SelectField label="Preset" value={t.preset} onChange={(v) => api.patchTheme({ preset: v })} options={PRESETS} />
      <SelectField label="Font" value={t.font ?? "Montserrat"} onChange={(v) => api.patchTheme({ font: v })} options={FONTS} />
      <SelectField label="Display font (name)" value={t.displayFont ?? t.font ?? "Montserrat"} onChange={(v) => api.patchTheme({ displayFont: v })} options={FONTS} />
      <TextField label="Corner radius (px)" type="number" value={t.radius?.toString()} onChange={(v) => api.patchTheme({ radius: v === "" ? undefined : Number(v) })} />
      <SelectField label="Background" value={bg.kind} onChange={(v) => api.patchBackground({ kind: v })} options={BACKGROUNDS} />
      {bg.kind === "image" ? (
        <AssetField label="Wallpaper" value={bg.image} onChange={(v) => api.patchBackground({ image: v })} />
      ) : null}
      <CheckboxField label="Brand-colored icons" checked={t.brandColors === true} onChange={(v) => api.patchTheme({ brandColors: v })} />

      <CheckboxField label="Custom colors" checked={showColors} onChange={toggleColors} />
      {showColors
        ? COLOR_FIELDS.map((f) => (
            <ColorField key={f.key} label={f.label} value={colors[f.key]} onChange={(v) => setColor(f.key, v)} />
          ))
        : null}

      <CheckboxField label="Custom CSS" checked={showCss} onChange={toggleCss} />
      {showCss ? (
        <>
          <TextArea
            label="Injected into the public page. Target .mako-* classes."
            value={t.customCss}
            onChange={(v) => api.patchTheme({ customCss: v })}
            rows={7}
            placeholder={".mako-link { border-radius: 999px }\n.mako-profile__name { letter-spacing: 0 }"}
          />
          <CssReference />
        </>
      ) : null}
    </div>
  );
}

function LinksEditor({
  links,
  onChange,
}: {
  links: Array<{ label: string; url: string }>;
  onChange: (links: Array<{ label: string; url: string }>) => void;
}) {
  const set = (i: number, patch: Partial<{ label: string; url: string }>) =>
    onChange(links.map((l, idx) => (idx === i ? { ...l, ...patch } : l)));
  return (
    <div className="bld-items">
      <span className="bld-field__label">Links</span>
      {links.map((l, i) => (
        <div className="bld-item" key={i}>
          <input className="bld-input" value={l.label} placeholder="label" onChange={(e) => set(i, { label: e.target.value })} />
          <input className="bld-input" value={l.url} placeholder="url" onChange={(e) => set(i, { url: e.target.value })} />
          <button className="bld-btn bld-btn--icon" title="Remove" onClick={() => onChange(links.filter((_, idx) => idx !== i))}>
            ×
          </button>
        </div>
      ))}
      <button className="bld-btn" onClick={() => onChange([...links, { label: "Link", url: "https://" }])}>
        Add link
      </button>
    </div>
  );
}
