import React, { useId, useState } from "react";
import { Link } from "react-router-dom";
import Tip from "./Tip";
import useWidth from "../../hooks/useWidth";
import { average } from "../../lib/stats";
import { tierFor } from "../../lib/score";
import { cn } from "../../lib/cn";

const HEIGHT = 248;
const TOP = 12;
const BOTTOM = 26;
const LEFT = 30;
const RIGHT = 10;
const TICKS = [0, 25, 50, 75, 100];

const yOf = (score) => TOP + (1 - score / 100) * (HEIGHT - TOP - BOTTOM);

/**
 * A smooth path through the points that never rises above or dips below them
 * (monotone cubic), so the curve does not invent a score.
 */
function smoothPath(points) {
  const slopes = points.slice(1).map(([x, y], index) => (y - points[index][1]) / (x - points[index][0]));
  const tangents = points.map((_, index) => {
    const before = slopes[index - 1];
    const after = slopes[index];
    if (before === undefined || after === undefined) return before ?? after ?? 0;
    return before * after <= 0 ? 0 : (2 * before * after) / (before + after);
  });
  return points
    .map(([x, y], index) => {
      if (index === 0) return `M${x},${y}`;
      const [fromX, fromY] = points[index - 1];
      const third = (x - fromX) / 3;
      return `C${fromX + third},${fromY + tangents[index - 1] * third} ${x - third},${y - tangents[index] * third} ${x},${y}`;
    })
    .join("");
}

/**
 * Scores from old to new. `points` are `{ id, to, label, note, value }`. The
 * whole height above a point belongs to it, and a click opens its report. The
 * line takes the colour of the tier it passes through.
 */
export default function TrendChart({ points }) {
  const [ref, width] = useWidth();
  const [active, setActive] = useState(null);
  const id = useId();

  const plot = Math.max(0, (width ?? 0) - LEFT - RIGHT);
  const band = plot / points.length;
  const xOf = (index) => LEFT + band * (index + 0.5);
  const line = smoothPath(points.map(({ value }, index) => [xOf(index), yOf(value)]));
  const mean = average(points.map(({ value }) => value));
  const last = points.length - 1;
  const shown = points[active];

  return (
    <div ref={ref} className="relative" style={{ height: HEIGHT }}>
      {width > 0 && (
        <>
          <svg width={width} height={HEIGHT} aria-hidden="true" className="block text-[12px]">
            <defs>
              <linearGradient id={`${id}tiers`} gradientUnits="userSpaceOnUse" x1="0" x2="0" y1={yOf(100)} y2={yOf(0)}>
                <stop offset="0.14" className="[stop-color:var(--good-mark)]" />
                <stop offset="0.3" className="[stop-color:var(--warn-mark)]" />
                <stop offset="0.55" className="[stop-color:var(--bad-mark)]" />
              </linearGradient>
              <linearGradient id={`${id}fade`} x1="0" x2="0" y1="0" y2="1">
                <stop offset="0" stopColor="#fff" stopOpacity="0.38" />
                <stop offset="1" stopColor="#fff" stopOpacity="0" />
              </linearGradient>
              <mask id={`${id}mask`} maskUnits="userSpaceOnUse" x="0" y="0" width={width} height={HEIGHT}>
                <rect y={TOP} width={width} height={yOf(0) - TOP} fill={`url(#${id}fade)`} />
              </mask>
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
                <path d={`${line}L${xOf(last)},${yOf(0)}L${xOf(0)},${yOf(0)}Z`} fill={`url(#${id}tiers)`} mask={`url(#${id}mask)`} />
                <line x1={LEFT} x2={width - RIGHT} y1={yOf(mean)} y2={yOf(mean)} className="stroke-faint" strokeWidth="1.5" strokeDasharray="6 4" />
              </>
            )}
            {shown && <line x1={xOf(active)} x2={xOf(active)} y1={TOP} y2={yOf(0)} className="stroke-line-strong" />}
            <path d={line} pathLength="1" fill="none" stroke={`url(#${id}tiers)`} strokeWidth="3" strokeLinejoin="round" strokeLinecap="round" className="draw glow text-accent/50" />
            {points.map((point, index) => (
              <circle
                key={point.id}
                cx={xOf(index)}
                cy={yOf(point.value)}
                r={index === active ? 7.5 : 6}
                strokeWidth="2"
                className={cn("fill-tone-mark stroke-sheet", tierFor(point.value).tone)}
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
