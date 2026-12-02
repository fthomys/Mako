"use client";

import { useId, useRef, useState, type ReactNode, type Ref } from "react";
import { IconGlyph } from "@/components/IconGlyph";
import type { IconData } from "@/lib/icons";
import { COMMON_ICONS, normalizeUrl, safeHref } from "@/lib/url";
import { isHexColor } from "@/lib/contrast";
import { uploadAsset } from "../actions";
import { IconPicker } from "./IconPicker";

export type IconMap = Record<string, IconData | null>;

function describedBy(...ids: unknown[]) {
  const list = ids.filter((id): id is string => typeof id === "string" && id !== "").join(" ");
  return list || undefined;
}

function Help({ id, hint, error }: { id: string; hint?: ReactNode; error?: ReactNode }) {
  return (
    <>
      {hint ? (
        <p id={`${id}-hint`} className="b-hint">
          {hint}
        </p>
      ) : null}
      {error ? (
        <p id={`${id}-error`} className="b-error">
          {error}
        </p>
      ) : null}
    </>
  );
}

interface TextInputProps {
  label: string;
  value: string | undefined;
  onChange: (v: string) => void;
  onBlur?: (v: string) => void;
  placeholder?: string;
  hint?: ReactNode;
  error?: ReactNode;
  mono?: boolean;
  type?: string;
  inputMode?: "text" | "url" | "email" | "numeric" | "tel";
  inputRef?: Ref<HTMLInputElement>;
  large?: boolean;
}

export function TextInput({
  label,
  value,
  onChange,
  onBlur,
  placeholder,
  hint,
  error,
  mono,
  type = "text",
  inputMode,
  inputRef,
  large,
}: TextInputProps) {
  const id = useId();
  return (
    <div className="b-field">
      <label className="b-label" htmlFor={id}>
        {label}
      </label>
      <input
        id={id}
        ref={inputRef}
        className={`b-input${mono ? " b-input--mono" : ""}${large ? " b-input--large" : ""}`}
        type={type}
        inputMode={inputMode}
        value={value ?? ""}
        placeholder={placeholder}
        onChange={(e) => onChange(e.target.value)}
        onBlur={onBlur ? (e) => onBlur(e.target.value) : undefined}
        aria-invalid={error ? true : undefined}
        aria-describedby={describedBy(hint && `${id}-hint`, error && `${id}-error`)}
        spellCheck={mono ? false : undefined}
        autoCapitalize={mono ? "off" : undefined}
        autoComplete="off"
      />
      <Help id={id} hint={hint} error={error} />
    </div>
  );
}

/**
 * A link field: monospace, URL keyboard, tidied on blur ("github.com/me" becomes
 * "https://github.com/me") and flagged when it cannot become a link.
 */
export function UrlInput({
  label,
  value,
  onChange,
  hint,
  error,
}: {
  label: string;
  value: string | undefined;
  onChange: (v: string) => void;
  hint?: ReactNode;
  /** Replaces the default check, for fields with a stricter rule. */
  error?: ReactNode;
}) {
  const invalid = value?.trim() && !safeHref(value) ? "Use a web address (https://…), mailto: or tel:" : undefined;
  return (
    <TextInput
      label={label}
      value={value}
      mono
      inputMode="url"
      placeholder="https://"
      onChange={onChange}
      onBlur={(v) => {
        const tidy = normalizeUrl(v);
        if (tidy !== v) onChange(tidy);
      }}
      hint={hint}
      error={error ?? invalid}
    />
  );
}

export function TextArea({
  label,
  value,
  onChange,
  placeholder,
  hint,
  rows = 3,
  mono,
}: {
  label: string;
  value: string | undefined;
  onChange: (v: string) => void;
  placeholder?: string;
  hint?: ReactNode;
  rows?: number;
  mono?: boolean;
}) {
  const id = useId();
  return (
    <div className="b-field">
      <label className="b-label" htmlFor={id}>
        {label}
      </label>
      <textarea
        id={id}
        className={`b-input b-textarea${mono ? " b-input--mono" : ""}`}
        rows={rows}
        value={value ?? ""}
        placeholder={placeholder}
        onChange={(e) => onChange(e.target.value)}
        aria-describedby={hint ? `${id}-hint` : undefined}
        spellCheck={mono ? false : undefined}
      />
      <Help id={id} hint={hint} />
    </div>
  );
}

export function SelectInput({
  label,
  value,
  onChange,
  options,
  hint,
}: {
  label: string;
  value: string;
  onChange: (v: string) => void;
  options: Array<{ value: string; label: string }>;
  hint?: ReactNode;
}) {
  const id = useId();
  return (
    <div className="b-field">
      <label className="b-label" htmlFor={id}>
        {label}
      </label>
      <select
        id={id}
        className="b-input b-select"
        value={value}
        onChange={(e) => onChange(e.target.value)}
        aria-describedby={hint ? `${id}-hint` : undefined}
      >
        {options.map((o) => (
          <option key={o.value} value={o.value}>
            {o.label}
          </option>
        ))}
      </select>
      <Help id={id} hint={hint} />
    </div>
  );
}

/** A row of radio buttons styled as one control. Arrow keys move between options. */
export function Segmented<T extends string>({
  label,
  value,
  onChange,
  options,
}: {
  label: string;
  value: T;
  onChange: (v: T) => void;
  options: Array<{ value: T; label: string }>;
}) {
  const name = useId();
  return (
    <fieldset className="b-field b-segmented">
      <legend className="b-label">{label}</legend>
      <div className="b-segmented__track">
        {options.map((o) => (
          <label key={o.value} className="b-segmented__opt">
            <input
              type="radio"
              name={name}
              value={o.value}
              checked={value === o.value}
              onChange={() => onChange(o.value)}
            />
            <span>{o.label}</span>
          </label>
        ))}
      </div>
    </fieldset>
  );
}

export function Switch({
  label,
  checked,
  onChange,
  hint,
  hideLabel = false,
}: {
  label: string;
  checked: boolean;
  onChange: (v: boolean) => void;
  hint?: ReactNode;
  hideLabel?: boolean;
}) {
  const id = useId();
  return (
    <div className={`b-switchfield${hideLabel ? " b-switchfield--bare" : ""}`}>
      <button
        id={id}
        type="button"
        role="switch"
        aria-checked={checked}
        aria-label={hideLabel ? label : undefined}
        aria-describedby={hint ? `${id}-hint` : undefined}
        className="b-switch"
        onClick={() => onChange(!checked)}
        title={hideLabel ? label : undefined}
      >
        <span className="b-switch__thumb" />
      </button>
      {hideLabel ? null : (
        <label className="b-switchfield__label" htmlFor={id}>
          {label}
        </label>
      )}
      {hint ? (
        <p id={`${id}-hint`} className="b-hint b-switchfield__hint">
          {hint}
        </p>
      ) : null}
    </div>
  );
}

export function RangeInput({
  label,
  value,
  onChange,
  min,
  max,
  step = 1,
  format,
}: {
  label: string;
  value: number;
  onChange: (v: number) => void;
  min: number;
  max: number;
  step?: number;
  format: (v: number) => string;
}) {
  const id = useId();
  return (
    <div className="b-field">
      <div className="b-field__row">
        <label className="b-label" htmlFor={id}>
          {label}
        </label>
        <output className="b-output" htmlFor={id}>
          {format(value)}
        </output>
      </div>
      <input
        id={id}
        className="b-range"
        type="range"
        min={min}
        max={max}
        step={step}
        value={value}
        onChange={(e) => onChange(Number(e.target.value))}
        aria-valuetext={format(value)}
      />
    </div>
  );
}

export function ColorInput({
  label,
  value,
  fallback,
  onChange,
}: {
  label: string;
  value: string | undefined;
  fallback: string;
  onChange: (v: string | undefined) => void;
}) {
  const id = useId();
  const [draft, setDraft] = useState<string | null>(null);
  const shown = draft ?? value ?? "";
  const invalid = shown !== "" && !isHexColor(shown);
  return (
    <div className="b-field b-color">
      <label className="b-label" htmlFor={id}>
        {label}
      </label>
      <div className="b-color__row">
        <input
          type="color"
          className="b-color__swatch"
          value={isHexColor(value) ? value : fallback}
          onChange={(e) => onChange(e.target.value)}
          aria-label={`${label}, color picker`}
        />
        <input
          id={id}
          className="b-input b-input--mono"
          value={shown}
          placeholder={fallback}
          spellCheck={false}
          onChange={(e) => {
            const v = e.target.value.trim();
            setDraft(v);
            if (v === "") onChange(undefined);
            else if (isHexColor(v)) onChange(v);
          }}
          onBlur={() => setDraft(null)}
          aria-invalid={invalid || undefined}
          aria-describedby={invalid ? `${id}-error` : undefined}
        />
      </div>
      {invalid ? (
        <p id={`${id}-error`} className="b-error">
          Use six-digit hex, like {fallback}
        </p>
      ) : null}
    </div>
  );
}

export function AssetInput({
  label,
  value,
  onChange,
  hint,
  round = false,
}: {
  label: string;
  value: string | undefined;
  onChange: (v: string) => void;
  hint?: ReactNode;
  round?: boolean;
}) {
  const id = useId();
  const fileRef = useRef<HTMLInputElement>(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  async function onPick(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    e.target.value = "";
    if (!file) return;
    setBusy(true);
    setError("");
    try {
      const fd = new FormData();
      fd.append("file", file);
      const result = await uploadAsset(fd);
      if (result.ok) onChange(result.url);
      else setError(result.error);
    } catch {
      setError("Upload failed. Check your connection and try again.");
    } finally {
      setBusy(false);
    }
  }

  return (
    <fieldset className="b-field b-asset">
      <legend className="b-label">{label}</legend>
      <div className="b-asset__row">
        <div className={`b-asset__thumb${round ? " b-asset__thumb--round" : ""}`}>
          {value ? (
            /* eslint-disable-next-line @next/next/no-img-element */
            <img src={value} alt="" />
          ) : (
            <span>None</span>
          )}
        </div>
        <div className="b-asset__actions">
          <button type="button" className="b-btn" onClick={() => fileRef.current?.click()} disabled={busy}>
            {busy ? "Uploading…" : value ? "Replace" : "Upload"}
          </button>
          {value ? (
            <button type="button" className="b-btn b-btn--quiet" onClick={() => onChange("")}>
              Remove
            </button>
          ) : null}
        </div>
        <input ref={fileRef} type="file" accept="image/*" hidden onChange={onPick} tabIndex={-1} />
      </div>
      <label className="b-label b-label--minor" htmlFor={id}>
        Or image URL
      </label>
      <input
        id={id}
        className="b-input b-input--mono"
        value={value ?? ""}
        placeholder="https://"
        spellCheck={false}
        onChange={(e) => onChange(e.target.value)}
        aria-describedby={describedBy(hint && `${id}-hint`, error && `${id}-error`)}
      />
      <Help id={id} hint={hint} />
      {error ? (
        <p id={`${id}-error`} className="b-error" role="alert">
          {error}
        </p>
      ) : null}
    </fieldset>
  );
}

export function IconDatalist() {
  return (
    <datalist id="mako-icons">
      {COMMON_ICONS.map((s) => (
        <option key={s} value={s} />
      ))}
    </datalist>
  );
}

/** Icon name input with a live preview of the glyph it resolves to. */
export function IconInput({
  label,
  value,
  onChange,
  icons,
  hint,
}: {
  label: string;
  value: string | undefined;
  onChange: (v: string) => void;
  icons: IconMap;
  hint?: ReactNode;
}) {
  const id = useId();
  const name = value?.trim() ?? "";
  const data = name ? icons[name] : undefined;
  const unknown = name !== "" && data === null;
  return (
    <div className="b-field">
      <label className="b-label" htmlFor={id}>
        {label}
      </label>
      <div className="b-iconinput">
        <span className="b-iconinput__glyph" aria-hidden="true">
          {data ? <IconGlyph data={data} size={18} /> : null}
        </span>
        <input
          id={id}
          className="b-input b-input--mono"
          list="mako-icons"
          value={value ?? ""}
          placeholder="none"
          spellCheck={false}
          autoCapitalize="off"
          onChange={(e) => onChange(e.target.value)}
          aria-invalid={unknown || undefined}
          aria-describedby={describedBy(hint && `${id}-hint`, unknown && `${id}-error`)}
        />
        <IconPicker value={name} onPick={onChange} fieldLabel={label} />
      </div>
      <Help
        id={id}
        hint={hint}
        error={unknown ? `No icon called “${name}”. Use a service name such as github or mastodon.` : undefined}
      />
    </div>
  );
}
