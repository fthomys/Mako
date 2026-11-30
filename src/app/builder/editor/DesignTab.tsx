"use client";

import { useState } from "react";
import type { BackgroundKind, ColorOverrides, FontName } from "@/lib/types";
import { FONTS, PRESETS, PRESET_OPTIONS, fontStack, resolveTheme } from "@/lib/theme";
import { contrastRatio } from "@/lib/contrast";
import type { EditConfig } from "../types";
import type { EditorActions } from "./useEditor";
import { AssetInput, ColorInput, RangeInput, Segmented, SelectInput, Switch, TextArea } from "./fields";
import { WarnGlyph } from "./glyphs";

const FONT_OPTIONS = (Object.keys(FONTS) as FontName[]).map((f) => ({ value: f, label: f }));

const COLOR_FIELDS: Array<{ key: keyof ColorOverrides; label: string }> = [
  { key: "bg", label: "Background" },
  { key: "bgElev", label: "Link background" },
  { key: "fg", label: "Text" },
  { key: "fgMuted", label: "Secondary text" },
  { key: "border", label: "Borders" },
  { key: "accent", label: "Accent" },
  { key: "accentFg", label: "Text on accent" },
];

const CSS_CLASSES: Array<[string, string]> = [
  [".mako-shell / .mako-main", "page wrapper / centered column"],
  [".mako-profile", "profile header"],
  [".mako-avatar", "profile photo"],
  [".mako-profile__tagline / __name / __bio", "profile text"],
  [".mako-section / .mako-section__title", "section and its title"],
  [".mako-blocks--stack / --grid / --row", "section layouts"],
  [".mako-link", "link row"],
  [".mako-link__icon / __label / __desc / __arrow", "parts of a link row"],
  [".mako-iconrow / .mako-iconbtn", "social icons row / one icon"],
  [".mako-btn--solid / --outline / --ghost", "button styles"],
  [".mako-heading / .mako-text / .mako-divider", "header, text, divider"],
  [".mako-image / .mako-embed", "image and player blocks"],
  [".mako-footer / .mako-footer__link", "footer"],
];

export function DesignTab({ config, actions }: { config: EditConfig; actions: EditorActions }) {
  const theme = config.theme ?? {};
  const resolved = resolveTheme(theme);
  const t = resolved.tokens;
  const colors = theme.colors ?? {};
  const [colorsOpen, setColorsOpen] = useState(Object.values(colors).some(Boolean));
  const [cssOpen, setCssOpen] = useState(Boolean(theme.customCss));
  const preset = resolved.preset;
  const bodyFont = resolved.bodyFont;

  const setColor = (key: keyof ColorOverrides, value: string | undefined) => {
    const next = { ...colors, [key]: value };
    if (!value) delete next[key];
    actions.patchTheme({ colors: Object.keys(next).length ? next : undefined });
  };

  const checks: Array<{ label: string; fg: string; bg: string }> = [
    { label: "Text on background", fg: t.fg, bg: t.bg },
    { label: "Secondary text on background", fg: t.fgMuted, bg: t.bg },
    { label: "Text on links", fg: t.fg, bg: t.bgElev },
    { label: "Secondary text on links", fg: t.fgMuted, bg: t.bgElev },
    { label: "Text on accent", fg: t.accentFg, bg: t.accent },
  ];

  return (
    <div className="b-stack">
      <section className="b-panel" aria-labelledby="theme-h">
        <h2 id="theme-h" className="b-h2">
          Theme
        </h2>
        <fieldset className="b-themes">
          <legend className="b-sr">Theme</legend>
          {PRESET_OPTIONS.map((p) => {
            const tok = PRESETS[p.id];
            return (
              <label key={p.id} className="b-theme">
                <input
                  type="radio"
                  name="preset"
                  className="b-sr"
                  checked={preset === p.id}
                  onChange={() => actions.patchTheme({ preset: p.id })}
                />
                <span
                  className="b-theme__swatch"
                  aria-hidden="true"
                  style={{ background: tok.bg, color: tok.fg, fontFamily: fontStack(resolved.displayFont) }}
                >
                  <span className="b-theme__aa">Aa</span>
                  <span
                    className="b-theme__link"
                    style={{ background: tok.bgElev, borderColor: tok.border, borderRadius: Math.min(tok.radius, 8) }}
                  >
                    <span style={{ color: tok.fg }}>Link</span>
                    <span className="b-theme__dot" style={{ background: tok.accent }} />
                  </span>
                </span>
                <span className="b-theme__name">{p.label}</span>
              </label>
            );
          })}
        </fieldset>
        {colorsOpen ? <p className="b-hint">Your custom colors below are applied on top of the theme.</p> : null}
      </section>

      <section className="b-panel" aria-labelledby="type-h">
        <h2 id="type-h" className="b-h2">
          Fonts
        </h2>
        <div className="b-grid2">
          <div>
            <SelectInput label="Text" value={bodyFont} onChange={(v) => actions.patchTheme({ font: v as FontName })} options={FONT_OPTIONS} />
            <p className="b-fontsample" style={{ fontFamily: fontStack(bodyFont) }}>
              {config.profile.bio?.split("\n")[0] || "Links, bio and buttons use this font."}
            </p>
          </div>
          <div>
            <SelectInput
              label="Name"
              value={resolved.displayFont}
              onChange={(v) => actions.patchTheme({ displayFont: v as FontName })}
              options={FONT_OPTIONS}
            />
            <p className="b-fontsample b-fontsample--display" style={{ fontFamily: fontStack(resolved.displayFont) }}>
              {config.profile.name || "Your name"}
            </p>
          </div>
        </div>
      </section>

      <section className="b-panel" aria-labelledby="shape-h">
        <h2 id="shape-h" className="b-h2">
          Shape and background
        </h2>
        <RangeInput
          label="Corner radius"
          value={t.radius}
          min={0}
          max={28}
          onChange={(v) => actions.patchTheme({ radius: v })}
          format={(v) => `${v} px`}
        />
        <Segmented<BackgroundKind>
          label="Background"
          value={resolved.background}
          onChange={(v) => actions.patchBackground({ kind: v })}
          options={[
            { value: "solid", label: "Plain" },
            { value: "dots", label: "Dots" },
            { value: "grid", label: "Grid" },
            { value: "image", label: "Image" },
          ]}
        />
        {resolved.background === "image" ? (
          <>
            <AssetInput label="Background image" value={theme.background?.image} onChange={(v) => actions.patchBackground({ image: v || undefined })} />
            <RangeInput
              label="Tint over the image"
              value={Math.round(resolved.backgroundOverlay * 100)}
              min={0}
              max={100}
              step={5}
              onChange={(v) => actions.patchBackground({ overlay: v / 100 })}
              format={(v) => `${v} %`}
            />
            <p className="b-hint">A stronger tint keeps text readable over busy photos.</p>
          </>
        ) : null}
        <Switch
          label="Brand colors for icons"
          checked={resolved.brandColors}
          onChange={(v) => actions.patchTheme({ brandColors: v || undefined })}
          hint="Each service in its own color, like Spotify green. Off: icons use your text color."
        />
      </section>

      <section className="b-panel" aria-labelledby="colors-h">
        <h2 id="colors-h" className="b-h2">
          Custom colors
        </h2>
        <Switch
          label="Override theme colors"
          checked={colorsOpen}
          onChange={(on) => {
            setColorsOpen(on);
            if (!on) actions.patchTheme({ colors: undefined });
          }}
        />
        {colorsOpen ? (
          <>
            <div className="b-grid2">
              {COLOR_FIELDS.map((f) => (
                <ColorInput
                  key={f.key}
                  label={f.label}
                  value={colors[f.key]}
                  fallback={PRESETS[preset][f.key]}
                  onChange={(v) => setColor(f.key, v)}
                />
              ))}
            </div>
            <ul className="b-checks" aria-label="Readability">
              {checks.map((c) => {
                const r = contrastRatio(c.fg, c.bg);
                const ok = r !== null && r >= 4.5;
                return (
                  <li key={c.label} className="b-check" data-ok={ok || undefined}>
                    <span className="b-check__sample" style={{ color: c.fg, background: c.bg }} aria-hidden="true">
                      Aa
                    </span>
                    <span>{c.label}</span>
                    <span className="b-check__ratio">
                      {r === null ? "?" : `${r.toFixed(1)}:1`}{" "}
                      {ok ? (
                        "readable"
                      ) : (
                        <span className="b-check__bad">
                          <WarnGlyph /> too low, aim for 4.5:1
                        </span>
                      )}
                    </span>
                  </li>
                );
              })}
            </ul>
          </>
        ) : null}
      </section>

      <section className="b-panel" aria-labelledby="css-h">
        <h2 id="css-h" className="b-h2">
          Custom CSS
        </h2>
        <Switch
          label="Add custom CSS"
          checked={cssOpen}
          onChange={(on) => {
            setCssOpen(on);
            if (!on) actions.patchTheme({ customCss: undefined });
          }}
        />
        {cssOpen ? (
          <>
            <TextArea
              label="CSS for your public page"
              value={theme.customCss}
              onChange={(v) => actions.patchTheme({ customCss: v || undefined })}
              rows={8}
              mono
              placeholder={".mako-link { border-radius: 999px; }\n:root { --mako-accent: #ff5500; }"}
              hint={
                <>
                  Applied after the theme, so it can override any <code>--mako-*</code> variable. The preview updates as you type.
                </>
              }
            />
            <details className="b-details">
              <summary>Classes you can target</summary>
              <dl className="b-cssref">
                {CSS_CLASSES.map(([sel, desc]) => (
                  <div key={sel}>
                    <dt>
                      <code>{sel}</code>
                    </dt>
                    <dd>{desc}</dd>
                  </div>
                ))}
              </dl>
              <p className="b-hint">
                Variables: <code>--mako-bg</code>, <code>--mako-bg-elev</code>, <code>--mako-bg-hover</code>, <code>--mako-fg</code>,{" "}
                <code>--mako-fg-muted</code>, <code>--mako-border</code>, <code>--mako-border-strong</code>, <code>--mako-accent</code>,{" "}
                <code>--mako-accent-fg</code>, <code>--mako-ring</code>, <code>--mako-radius</code>, <code>--mako-font-body</code>,{" "}
                <code>--mako-font-display</code>.
              </p>
            </details>
          </>
        ) : null}
      </section>
    </div>
  );
}
