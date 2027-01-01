import React, { useId, useState } from "react";
import { Link } from "react-router-dom";
import Tip from "./Tip";
import useWidth from "../../hooks/useWidth";
import { average } from "../../lib/stats";
import { tierFor } from "../../lib/score";
import { cn } from "../../lib/cn";

const HEIGHT = 208;
const TOP = 10;
const BOTTOM = 26;
const LEFT = 30;
const RIGHT = 10;
const TICKS = [0, 25, 50, 75, 100];

const yOf = (score) => TOP + (1 - score / 100) * (HEIGHT - TOP - BOTTOM);

/**
 * Scores from old to new. `points` are `{ id, to, label, note, value }`. The
 * whole height above a point belongs to it, and a click opens its report.
 */
export default function TrendChart({ points }) {
  const [ref, width] = useWidth();
  const [active, setActive] = useState(null);
  const fade = useId();

  const plot = Math.max(0, (width ?? 0) - LEFT - RIGHT);
  const band = plot / points.length;
  const xOf = (index) => LEFT + band * (index + 0.5);
  const line = points.map(({ value }, index) => `${index === 0 ? "M" : "L"}${xOf(index)},${yOf(value)}`).join("");
  const mean = average(points.map(({ value }) => value));
  const last = points.length - 1;
  const shown = points[active];

  return (
    <div ref={ref} className="relative" style={{ height: HEIGHT }}>
      {width > 0 && (
        <>
          <svg width={width} height={HEIGHT} aria-hidden="true" className="block text-[12px]">
            <defs>
              <linearGradient id={fade} x1="0" y1="0" x2="0" y2="1">
                <stop offset="0" className="[stop-color:var(--info-mark)]" stopOpacity="0.16" />
                <stop offset="1" className="[stop-color:var(--info-mark)]" stopOpacity="0" />
              </linearGradient>
            </defs>
            {TICKS.map((tick) => (
              <g key={tick}>
                <line x1={LEFT} x2={width - RIGHT} y1={yOf(tick)} y2={yOf(tick)} className="stroke-line" />
                <text x={LEFT - 8} y={yOf(tick)} dy="0.35em" textAnchor="end" className="fill-faint tabular-nums">
                  {tick}
                </text>
              </g>
            ))}
            {points.length > 1 && (
              <>
                <path d={`${line}L${xOf(last)},${yOf(0)}L${xOf(0)},${yOf(0)}Z`} fill={`url(#${fade})`} />
                <line x1={LEFT} x2={width - RIGHT} y1={yOf(mean)} y2={yOf(mean)} className="stroke-faint" strokeWidth="1.5" strokeDasharray="6 4" />
              </>
            )}
            {shown && <line x1={xOf(active)} x2={xOf(active)} y1={TOP} y2={yOf(0)} className="stroke-line-strong" />}
            <path d={line} fill="none" strokeWidth="2" strokeLinejoin="round" strokeLinecap="round" className="stroke-(--info-mark)" />
            {points.map(({ id, value }, index) => (
              <circle
                key={id}
                cx={xOf(index)}
                cy={yOf(value)}
                r={index === active ? 6 : 4.5}
                strokeWidth="2"
                className={cn("fill-tone-mark stroke-sheet", tierFor(value).tone)}
              />
            ))}
            <text x={LEFT} y={HEIGHT - 6} className="fill-faint">
              {points.length > 1 ? "Oldest" : ""}
            </text>
            <text x={width - RIGHT} y={HEIGHT - 6} textAnchor="end" className="fill-faint">
              Newest
            </text>
            {points.length > 1 && (
              <>
                <line x1={LEFT + plot / 2 - 62} x2={LEFT + plot / 2 - 40} y1={HEIGHT - 10} y2={HEIGHT - 10} className="stroke-faint" strokeWidth="1.5" strokeDasharray="6 4" />
                <text x={LEFT + plot / 2 - 32} y={HEIGHT - 6} className="fill-muted">
                  Average {mean}
                </text>
              </>
            )}
          </svg>
          <ol aria-label="Scores, oldest first">
            {points.map(({ id, to, label, value }, index) => (
              <li key={id}>
                <Link
                  to={to}
                  aria-label={`${label}: ${value}`}
                  onPointerEnter={() => setActive(index)}
                  onPointerLeave={() => setActive(null)}
                  onFocus={() => setActive(index)}
                  onBlur={() => setActive(null)}
                  className="absolute inset-y-0 rounded-md focus-visible:-outline-offset-2"
                  style={{ left: LEFT + band * index, width: band }}
                />
              </li>
            ))}
          </ol>
          {shown && (
            <Tip x={xOf(active) / width} top={yOf(shown.value) > 84 ? 4 : HEIGHT - 84} value={shown.value} label={shown.label}>
              <p className="text-faint">{shown.note}</p>
            </Tip>
          )}
        </>
      )}
    </div>
  );
}
