"use client";

import { useRef, useState } from "react";
import { uploadAsset } from "./actions";
import { IconGlyph } from "@/components/IconGlyph";
import { COMMON_ICONS } from "@/lib/url";
import type { IconData } from "@/lib/icons";

type IconLookup = (name: string) => IconData | null;

export function IconDatalist() {
  return (
    <datalist id="mako-icons">
      {COMMON_ICONS.map((s) => (
        <option key={s} value={s} />
      ))}
    </datalist>
  );
}

export function IconInput({
  value,
  onChange,
  icon,
  placeholder = "icon",
}: {
  value: string | undefined;
  onChange: (v: string) => void;
  icon: IconLookup;
  placeholder?: string;
}) {
  const data = value ? icon(value) : null;
  return (
    <div className="bld-iconfield">
      <span className="bld-iconfield__preview" aria-hidden="true">
        {data ? <IconGlyph data={data} size={18} /> : null}
      </span>
      <input
        className="bld-input"
        list="mako-icons"
        value={value ?? ""}
        placeholder={placeholder}
        onChange={(e) => onChange(e.target.value)}
        spellCheck={false}
        autoCapitalize="off"
      />
    </div>
  );
}

export function IconField({
  label,
  value,
  onChange,
  icon,
}: {
  label: string;
  value: string | undefined;
  onChange: (v: string) => void;
  icon: IconLookup;
}) {
  return (
    <label className="bld-field">
      <span className="bld-field__label">{label}</span>
      <IconInput value={value} onChange={onChange} icon={icon} placeholder="github, globe, mail..." />
    </label>
  );
}

export function AssetField({
  label,
  value,
  onChange,
  placeholder,
}: {
  label: string;
  value: string | undefined;
  onChange: (v: string) => void;
  placeholder?: string;
}) {
  const inputRef = useRef<HTMLInputElement>(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  async function onPick(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;
    setBusy(true);
    setError("");
    const fd = new FormData();
    fd.append("file", file);
    const result = await uploadAsset(fd);
    setBusy(false);
    if (result.ok) onChange(result.url);
    else setError(result.error);
    if (inputRef.current) inputRef.current.value = "";
  }

  return (
    <div className="bld-field">
      <span className="bld-field__label">{label}</span>
      <div className="bld-asset">
        <input
          className="bld-input"
          value={value ?? ""}
          placeholder={placeholder ?? "/uploads/... or https://"}
          onChange={(e) => onChange(e.target.value)}
          spellCheck={false}
        />
        <button className="bld-btn" type="button" onClick={() => inputRef.current?.click()} disabled={busy}>
          {busy ? "..." : "Upload"}
        </button>
        <input ref={inputRef} type="file" accept="image/*" hidden onChange={onPick} />
      </div>
      {value ? (
        <div className="bld-asset__preview">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={value} alt="" />
        </div>
      ) : null}
      {error ? <span className="bld-asset__error">{error}</span> : null}
    </div>
  );
}

export function TextField({
  label,
  value,
  onChange,
  placeholder,
  type = "text",
}: {
  label: string;
  value: string | undefined;
  onChange: (v: string) => void;
  placeholder?: string;
  type?: string;
}) {
  return (
    <label className="bld-field">
      <span className="bld-field__label">{label}</span>
      <input
        className="bld-input"
        type={type}
        value={value ?? ""}
        placeholder={placeholder}
        onChange={(e) => onChange(e.target.value)}
        spellCheck={false}
      />
    </label>
  );
}

export function TextArea({
  label,
  value,
  onChange,
  placeholder,
  rows = 3,
}: {
  label: string;
  value: string | undefined;
  onChange: (v: string) => void;
  placeholder?: string;
  rows?: number;
}) {
  return (
    <label className="bld-field">
      <span className="bld-field__label">{label}</span>
      <textarea
        className="bld-input bld-textarea"
        rows={rows}
        value={value ?? ""}
        placeholder={placeholder}
        onChange={(e) => onChange(e.target.value)}
      />
    </label>
  );
}

export function SelectField({
  label,
  value,
  onChange,
  options,
}: {
  label: string;
  value: string | undefined;
  onChange: (v: string) => void;
  options: Array<{ value: string; label: string }>;
}) {
  return (
    <label className="bld-field">
      <span className="bld-field__label">{label}</span>
      <select
        className="bld-input bld-select"
        value={value ?? options[0]?.value ?? ""}
        onChange={(e) => onChange(e.target.value)}
      >
        {options.map((o) => (
          <option key={o.value} value={o.value}>
            {o.label}
          </option>
        ))}
      </select>
    </label>
  );
}

export function CheckboxField({
  label,
  checked,
  onChange,
}: {
  label: string;
  checked: boolean;
  onChange: (v: boolean) => void;
}) {
  return (
    <label className="bld-field bld-field--row">
      <input type="checkbox" checked={checked} onChange={(e) => onChange(e.target.checked)} />
      <span className="bld-field__label">{label}</span>
    </label>
  );
}

export function ColorField({
  label,
  value,
  onChange,
}: {
  label: string;
  value: string | undefined;
  onChange: (v: string) => void;
}) {
  return (
    <label className="bld-field">
      <span className="bld-field__label">{label}</span>
      <div className="bld-color">
        <input
          type="color"
          value={value && /^#[0-9a-fA-F]{6}$/.test(value) ? value : "#888888"}
          onChange={(e) => onChange(e.target.value)}
        />
        <input
          className="bld-input"
          type="text"
          value={value ?? ""}
          placeholder="#rrggbb or empty for preset"
          onChange={(e) => onChange(e.target.value)}
          spellCheck={false}
        />
      </div>
    </label>
  );
}
