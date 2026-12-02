"use client";

import { memo, useEffect, useRef, useState, type KeyboardEvent } from "react";
import type { StatsSummary } from "@/lib/stats";
import { clickIds, iconItemLabel, usableIconItems } from "@/lib/blocks";
import { plural } from "@/lib/format";
import { getStats } from "../actions";
import { TYPE_LABEL, blockTitle, type EditConfig } from "../types";
import type { EditorActions } from "./useEditor";
import { Segmented, Switch, type IconMap } from "./fields";

type Period = "7" | "30" | "90";
type Load = { status: "loading" } | { status: "error" } | { status: "ready"; data: StatsSummary };

const num = new Intl.NumberFormat();
const dayShort = new Intl.DateTimeFormat(undefined, { timeZone: "UTC", day: "numeric", month: "short" });
const dayLong = new Intl.DateTimeFormat(undefined, { timeZone: "UTC", weekday: "short", day: "numeric", month: "short" });
const dayLabel = (day: string, long = false) => (long ? dayLong : dayShort).format(new Date(`${day}T00:00:00Z`));

/** Clean axis maximum: 4, 5, 10, 20, 50, 100… */
function niceMax(max: number): number {
  if (max <= 4) return 4;
  const pow = 10 ** Math.floor(Math.log10(max));
  for (const step of [1, 2, 5, 10]) if (step * pow >= max) return step * pow;
  return 10 * pow;
}

interface Target {
  id: string;
  title: string;
  kind: string;
  hidden: boolean;
}

/** Everything on the page whose clicks are counted, in page order. */
function targetsOf(config: EditConfig, icons: IconMap): Target[] {
  return config.sections.flatMap((section) =>
    section.blocks.flatMap((b): Target[] => {
      const hidden = Boolean(b.hidden);
      if (b.type === "iconRow") {
        return usableIconItems(b).flatMap((it) =>
          it.id ? [{ id: it.id, title: iconItemLabel(it, icons[it.icon]?.title), kind: "Social icon", hidden }] : [],
        );
      }
      return clickIds(b).map((id) => ({ id, title: blockTitle(b), kind: TYPE_LABEL[b.type], hidden }));
    }),
  );
}

export function StatsTab({ config, icons, actions }: { config: EditConfig; icons: IconMap; actions: EditorActions }) {
  const enabled = config.stats?.enabled !== false;
  const [period, setPeriod] = useState<Period>("30");
  const [load, setLoad] = useState<Load>({ status: "loading" });
  const [attempt, setAttempt] = useState(0);

  useEffect(() => {
    let cancelled = false;
    getStats(Number(period))
      .then((data) => !cancelled && setLoad({ status: "ready", data }))
      .catch(() => !cancelled && setLoad({ status: "error" }));
    return () => {
      cancelled = true;
    };
  }, [period, attempt]);

  return (
    <div className="b-stack">
      <section className="b-panel" aria-labelledby="stats-h">
        <div className="b-panel__row">
          <h2 id="stats-h" className="b-h2">
            Visits and clicks
          </h2>
          <Segmented<Period>
            label="Period"
            value={period}
            onChange={(p) => {
              setPeriod(p);
              setLoad({ status: "loading" });
            }}
            options={[
              { value: "7", label: "7 days" },
              { value: "30", label: "30 days" },
              { value: "90", label: "90 days" },
            ]}
          />
        </div>

        {!enabled ? (
          <p className="b-empty b-empty--small">
            Counting is off, so no new visits are recorded. Numbers from before stay below.
          </p>
        ) : null}

        {load.status === "loading" ? (
          <p className="b-hint" role="status">
            Loading the numbers…
          </p>
        ) : load.status === "error" ? (
          <div className="b-alert b-alert--inline" role="alert">
            <p>The numbers could not be loaded. Check that Mako is running.</p>
            <button
              type="button"
              className="b-btn"
              onClick={() => {
                setLoad({ status: "loading" });
                setAttempt((a) => a + 1);
              }}
            >
              Try again
            </button>
          </div>
        ) : (
          <StatsBody data={load.data} targets={targetsOf(config, icons)} />
        )}
      </section>

      <section className="b-panel" aria-labelledby="counting-h">
        <h2 id="counting-h" className="b-h2">
          Counting
        </h2>
        <Switch
          label="Count visits and clicks"
          checked={enabled}
          onChange={(on) => actions.patchStats({ enabled: on ? undefined : false })}
          hint="Takes effect when you publish."
        />
        <p className="b-hint">
          Mako keeps one number per day for page views and one per link. It stores no IP addresses, cookies or device details, and
          your own visits while you are logged in are not counted. Days are counted in UTC. Numbers older than about 13 months are
          deleted.
        </p>
      </section>
    </div>
  );
}

function StatsBody({ data, targets }: { data: StatsSummary; targets: Target[] }) {
  const totalClicks = targets.reduce((sum, t) => sum + (data.clicks[t.id] ?? 0), 0);

  if (data.views === 0 && totalClicks === 0) {
    return (
      <p className="b-empty">
        No visits counted in the last {data.days} days. A view is counted each time someone opens your published page.
      </p>
    );
  }

  const ranked = [...targets].sort((a, b) => (data.clicks[b.id] ?? 0) - (data.clicks[a.id] ?? 0));
  const maxClicks = Math.max(1, ...ranked.map((t) => data.clicks[t.id] ?? 0));

  return (
    <>
      <p className="b-summary">
        <strong>{num.format(data.views)}</strong> {plural(data.views, "page view")} and <strong>{num.format(totalClicks)}</strong>{" "}
        {plural(totalClicks, "click")} on your links in the last {data.days} days.
      </p>

      <ViewsChart daily={data.daily} />

      <h3 className="b-h3">Clicks per link</h3>
      {ranked.length === 0 ? (
        <p className="b-hint">Add a link, button or contact card to see its clicks here.</p>
      ) : (
        <ol className="b-meters">
          {ranked.map((t) => {
            const n = data.clicks[t.id] ?? 0;
            return (
              <li key={t.id} className="b-meter">
                <span className="b-meter__name">
                  <span className="b-meter__title">{t.title}</span>
                  <span className="b-meter__kind">
                    {t.kind}
                    {t.hidden ? " · hidden" : ""}
                  </span>
                </span>
                <span className="b-meter__track" aria-hidden="true">
                  <span className="b-meter__bar" style={{ width: `${(n / maxClicks) * 100}%` }} />
                </span>
                <span className="b-meter__value">{num.format(n)}</span>
              </li>
            );
          })}
        </ol>
      )}
    </>
  );
}

const H = 180;
const PAD = { top: 12, right: 8, bottom: 26, left: 40 };

function ViewsChart({ daily }: { daily: StatsSummary["daily"] }) {
  const box = useRef<HTMLDivElement>(null);
  const [width, setWidth] = useState(0);
  const [active, setActive] = useState<number | null>(null);

  useEffect(() => {
    const el = box.current;
    if (!el) return;
    const ro = new ResizeObserver(([entry]) => setWidth(Math.floor(entry.contentRect.width)));
    ro.observe(el);
    return () => ro.disconnect();
  }, []);

  const n = daily.length;
  const max = niceMax(Math.max(...daily.map((d) => d.views)));
  const plotW = Math.max(0, width - PAD.left - PAD.right);
  const plotH = H - PAD.top - PAD.bottom;
  const band = n ? plotW / n : 0;
  const barW = Math.max(2, Math.min(24, band - 2));
  const y = (v: number) => PAD.top + plotH - (v / max) * plotH;
  const labelIdx = n <= 7 ? daily.map((_, i) => i) : [0, Math.floor((n - 1) / 2), n - 1];

  const onKey = (e: KeyboardEvent<HTMLDivElement>) => {
    const moves: Record<string, number> = { ArrowRight: 1, ArrowLeft: -1 };
    if (e.key === "Home" || e.key === "End") {
      e.preventDefault();
      setActive(e.key === "Home" ? 0 : n - 1);
    } else if (e.key in moves) {
      e.preventDefault();
      setActive((a) => Math.max(0, Math.min(n - 1, (a ?? n - 1) + moves[e.key])));
    }
  };

  const current = active !== null ? daily[active] : null;

  return (
    <figure className="b-chart">
      <figcaption className="b-h3">Page views per day</figcaption>
      <div
        ref={box}
        className="b-chart__plot"
        tabIndex={0}
        role="group"
        aria-label="Page views per day. Use the left and right arrow keys to read single days."
        onKeyDown={onKey}
        onFocus={() => setActive((a) => a ?? n - 1)}
        onBlur={() => setActive(null)}
        onPointerLeave={() => setActive(null)}
        onPointerMove={(e) => {
          const x = e.clientX - e.currentTarget.getBoundingClientRect().left - PAD.left;
          setActive(band > 0 && x >= 0 && x < plotW ? Math.floor(x / band) : null);
        }}
      >
        {width > 0 ? (
          <svg width={width} height={H} aria-hidden="true">
            {[0, max / 2, max].map((t) => (
              <g key={t}>
                <line x1={PAD.left} x2={width - PAD.right} y1={y(t)} y2={y(t)} className="b-chart__grid" />
                <text x={PAD.left - 8} y={y(t)} dy="0.32em" textAnchor="end" className="b-chart__tick">
                  {num.format(t)}
                </text>
              </g>
            ))}
            {daily.map((d, i) => {
              const x = PAD.left + i * band + (band - barW) / 2;
              const h = (d.views / max) * plotH;
              if (h <= 0) return null;
              const r = Math.min(4, barW / 2, h);
              const top = PAD.top + plotH - h;
              const bottom = PAD.top + plotH;
              return (
                <path
                  key={d.day}
                  className="b-chart__bar"
                  data-active={i === active || undefined}
                  d={`M${x},${bottom}V${top + r}Q${x},${top} ${x + r},${top}H${x + barW - r}Q${x + barW},${top} ${x + barW},${top + r}V${bottom}Z`}
                />
              );
            })}
            {labelIdx.map((i) => (
              <text
                key={i}
                x={PAD.left + i * band + band / 2}
                y={H - 6}
                textAnchor={n > 7 && i === 0 ? "start" : n > 7 && i === n - 1 ? "end" : "middle"}
                className="b-chart__tick"
              >
                {dayLabel(daily[i].day)}
              </text>
            ))}
          </svg>
        ) : null}
        {current && active !== null && width > 0 ? (
          <div
            className="b-chart__tip"
            style={{
              left: Math.min(Math.max(PAD.left + active * band + band / 2, 70), width - 70),
              top: Math.max(0, y(current.views) - 52),
            }}
          >
            <strong>{num.format(current.views)}</strong> {plural(current.views, "view")}
            <span>{dayLabel(current.day, true)}</span>
          </div>
        ) : null}
      </div>
      <p className="b-sr" aria-live="polite">
        {current ? `${dayLabel(current.day, true)}: ${current.views} ${plural(current.views, "view")}` : ""}
      </p>
      <DayTable daily={daily} />
    </figure>
  );
}

/** The chart's data as a table. Memoized: it does not change while the pointer moves over the chart. */
const DayTable = memo(function DayTable({ daily }: { daily: StatsSummary["daily"] }) {
  return (
    <details className="b-details">
      <summary>Show as table</summary>
      <table className="b-table">
        <thead>
          <tr>
            <th scope="col">Day (UTC)</th>
            <th scope="col">Page views</th>
          </tr>
        </thead>
        <tbody>
          {[...daily].reverse().map((d) => (
            <tr key={d.day}>
              <td>{dayLabel(d.day, true)}</td>
              <td>{num.format(d.views)}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </details>
  );
});
