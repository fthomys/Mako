"use client";

import { useEffect, useId, useRef, useState, type KeyboardEvent } from "react";
import { IconGlyph } from "@/components/IconGlyph";
import type { IconMatch } from "@/lib/icons";
import { plural } from "@/lib/format";
import { searchIcons } from "../actions";
import { CloseGlyph } from "./glyphs";

type Result = { total: number; items: IconMatch[] };

/** Answers already fetched in this tab, by query. A result is a few dozen KB of SVG paths. */
const answered = new Map<string, Result>();

function summaryText(status: "loading" | "ready" | "error", query: string, result: Result | null): string {
  if (status === "loading") return "Searching…";
  if (status === "error" || !result) return "";
  const q = query.trim();
  if (!q) return "Common choices. Type to search every icon.";
  if (result.total === 0) return `No icon matches “${q}”. Try the name of the service.`;
  if (result.total > result.items.length) {
    return `Showing ${result.items.length} of ${result.total} matches. Type more to narrow it down.`;
  }
  return `${result.total} ${plural(result.total, "match", "matches")}`;
}

/**
 * Searchable grid over every simple-icons brand plus Mako's own glyphs.
 * The catalog stays on the server; each search returns up to 60 matches.
 */
export function IconPicker({ value, onPick, fieldLabel }: { value?: string; onPick: (name: string) => void; fieldLabel: string }) {
  const titleId = useId();
  const searchId = useId();
  const dialog = useRef<HTMLDialogElement>(null);
  const trigger = useRef<HTMLButtonElement>(null);
  const grid = useRef<HTMLUListElement>(null);
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState("");
  const [result, setResult] = useState<Result | null>(null);
  const [status, setStatus] = useState<"loading" | "ready" | "error">("loading");
  const [attempt, setAttempt] = useState(0);
  const [active, setActive] = useState(0);

  useEffect(() => {
    if (!open || !dialog.current || dialog.current.open) return;
    dialog.current.showModal();
    // showModal() focuses the first control (the close button); searching is what people came for.
    document.getElementById(searchId)?.focus();
  }, [open, searchId]);

  useEffect(() => {
    if (!open) return;
    let cancelled = false;
    const key = query.trim().toLowerCase();
    const show = (r: Result) => {
      if (cancelled) return;
      setResult(r);
      setActive(0);
      setStatus("ready");
    };
    const cachedResult = answered.get(key);
    const timer = setTimeout(
      () => {
        if (cachedResult) return show(cachedResult);
        searchIcons(key)
          .then((r) => {
            answered.set(key, r);
            show(r);
          })
          .catch(() => !cancelled && setStatus("error"));
      },
      key && !cachedResult ? 180 : 0,
    );
    return () => {
      cancelled = true;
      clearTimeout(timer);
    };
  }, [open, query, attempt]);

  const close = () => dialog.current?.close();
  const pick = (name: string) => {
    onPick(name);
    close();
  };

  const cells = () => [...(grid.current?.querySelectorAll<HTMLButtonElement>("button") ?? [])];
  const focusCell = (i: number) => {
    const list = cells();
    if (list.length === 0) return;
    const next = Math.max(0, Math.min(list.length - 1, i));
    setActive(next);
    list[next].focus();
  };

  const onGridKey = (e: KeyboardEvent<HTMLUListElement>) => {
    const list = cells();
    const i = list.indexOf(document.activeElement as HTMLButtonElement);
    if (i === -1) return;
    const columns = list.filter((b) => b.offsetTop === list[0].offsetTop).length || 1;
    const moves: Record<string, number> = {
      ArrowRight: i + 1,
      ArrowLeft: i - 1,
      ArrowDown: i + columns,
      ArrowUp: i - columns,
      Home: 0,
      End: list.length - 1,
    };
    if (!(e.key in moves)) return;
    e.preventDefault();
    if (e.key === "ArrowUp" && i < columns) {
      document.getElementById(searchId)?.focus();
      return;
    }
    focusCell(moves[e.key]);
  };

  const items = result?.items ?? [];
  const summary = summaryText(status, query, result);

  return (
    <>
      <button
        ref={trigger}
        type="button"
        className="b-btn"
        aria-haspopup="dialog"
        aria-label={`Browse icons for ${fieldLabel}`}
        onClick={() => {
          setStatus("loading");
          setOpen(true);
        }}
      >
        Browse
      </button>
      {open ? (
        <dialog
          ref={dialog}
          className="b-dialog"
          aria-labelledby={titleId}
          onClose={() => {
            setOpen(false);
            setQuery("");
            trigger.current?.focus();
          }}
          onClick={(e) => {
            if (e.target === dialog.current) close();
          }}
        >
          <div className="b-dialog__head">
            <h2 id={titleId} className="b-h2">
              Choose an icon
            </h2>
            <button type="button" className="b-iconbtn" onClick={close} aria-label="Close">
              <CloseGlyph />
            </button>
          </div>
          <div className="b-field">
            <label className="b-label" htmlFor={searchId}>
              Search by name, like github or mastodon
            </label>
            <input
              id={searchId}
              className="b-input"
              type="search"
              autoComplete="off"
              spellCheck={false}
              value={query}
              onChange={(e) => {
                setQuery(e.target.value);
                setStatus("loading");
              }}
              onKeyDown={(e) => {
                if (e.key === "Enter" && items[0]) {
                  e.preventDefault();
                  pick(items[0].name);
                } else if (e.key === "ArrowDown") {
                  e.preventDefault();
                  focusCell(0);
                }
              }}
            />
            <p className="b-hint" role="status">
              {summary}
            </p>
            {status === "error" ? (
              <p className="b-error">
                The search did not answer.{" "}
                <button
                  type="button"
                  className="b-btn b-btn--quiet"
                  onClick={() => {
                    setStatus("loading");
                    setAttempt((a) => a + 1);
                  }}
                >
                  Try again
                </button>
              </p>
            ) : null}
          </div>
          <ul ref={grid} className="b-icongrid" aria-label="Icons" onKeyDown={onGridKey} aria-busy={status === "loading"}>
            {items.map((it, i) => (
              <li key={it.name}>
                <button
                  type="button"
                  className="b-iconcell"
                  aria-pressed={value === it.name}
                  tabIndex={i === active ? 0 : -1}
                  onClick={() => pick(it.name)}
                  onFocus={() => setActive(i)}
                >
                  <IconGlyph data={it.data} size={24} />
                  <span>{it.title}</span>
                </button>
              </li>
            ))}
          </ul>
          <div className="b-dialog__foot">
            <button type="button" className="b-btn b-btn--quiet" onClick={() => pick("")} disabled={!value}>
              Remove icon
            </button>
          </div>
        </dialog>
      ) : null}
    </>
  );
}
