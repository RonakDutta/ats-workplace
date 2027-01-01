import React, { useState } from "react";
import { Link } from "react-router-dom";
import Legend from "../../components/charts/Legend";
import Tip from "../../components/charts/Tip";
import useWidth from "../../hooks/useWidth";
import { canBeMapped, candidatePath, displayName, formatYears, STATUSES } from "../../lib/candidates";
import { cn } from "../../lib/cn";
import { plural } from "../../lib/format";

const HEIGHT = 272;
const TOP = 10;
const BOTTOM = 40;
const LEFT = 30;
const RIGHT = 14;
const SCORES = [0, 20, 40, 60, 80, 100];
const STRONG = 80;

const yOf = (score) => TOP + (1 - score / 100) * (HEIGHT - TOP - BOTTOM);
const toneOf = (candidate) => STATUSES.find(({ id }) => id === candidate.status)?.tone ?? "tone-info";

/**
 * Everyone by experience and score, coloured by decision. Click someone to open
 * them, unless `linked` is off, as it is for the example on the landing page.
 */
export default function TalentMap({ candidates, linked = true }) {
  const [ref, width] = useWidth();
  const [active, setActive] = useState(null);
  const people = canBeMapped(candidates);
  const Dot = linked ? Link : "button";
  const hidden = candidates.length - people.length;

  const step = Math.max(...people.map(({ years_experience }) => years_experience)) > 20 ? 10 : 5;
  const most = Math.max(step, Math.ceil(Math.max(...people.map(({ years_experience }) => years_experience + 0.5)) / step) * step);
  const years = Array.from({ length: most / step + 1 }, (_, index) => index * step);
  const xOf = (value) => LEFT + (value / most) * Math.max(0, (width ?? 0) - LEFT - RIGHT);
  const shown = people.find(({ id }) => id === active);

  return (
    <div>
      <div className="flex flex-wrap items-center justify-between gap-x-4 gap-y-1 mb-2">
        <Legend items={STATUSES} />
        {hidden > 0 && <p className="text-[13px] text-faint">{plural(hidden, "resume")} without clear dates not shown</p>}
      </div>
      <div ref={ref} className="relative" style={{ height: HEIGHT }}>
        {width > 0 && (
          <>
            <svg width={width} height={HEIGHT} aria-hidden="true" className="block text-[12px]">
              <rect x={LEFT} y={yOf(100)} width={width - LEFT - RIGHT} height={yOf(STRONG) - yOf(100)} className="fill-(--good-mark)" opacity="0.1" />
              <text x={LEFT + 8} y={yOf(STRONG) - 8} className="fill-(--good-ink)">
                Strong match
              </text>
              {SCORES.map((score) => (
                <g key={score}>
                  <line x1={LEFT} x2={width - RIGHT} y1={yOf(score)} y2={yOf(score)} className="stroke-line" />
                  <text x={LEFT - 8} y={yOf(score)} dy="0.35em" textAnchor="end" className="fill-faint tabular-nums">
                    {score}
                  </text>
                </g>
              ))}
              {years.map((value) => (
                <text key={value} x={xOf(value)} y={yOf(0) + 18} textAnchor="middle" className="fill-faint tabular-nums">
                  {value}
                </text>
              ))}
              <text x={LEFT + (width - LEFT - RIGHT) / 2} y={HEIGHT - 4} textAnchor="middle" className="fill-faint">
                Years of experience
              </text>
              {shown && (
                <g className="stroke-line-strong" strokeDasharray="3 4">
                  <line x1={LEFT} x2={xOf(shown.years_experience)} y1={yOf(shown.score)} y2={yOf(shown.score)} />
                  <line x1={xOf(shown.years_experience)} x2={xOf(shown.years_experience)} y1={yOf(shown.score)} y2={yOf(0)} />
                </g>
              )}
            </svg>
            <ol aria-label="Candidates by experience and score">
              {people.map((candidate, index) => (
                <li key={candidate.id} className={toneOf(candidate)}>
                  <Dot
                    {...(linked ? { to: candidatePath(candidate) } : { type: "button" })}
                    aria-label={`${displayName(candidate)}: ${candidate.score}, ${formatYears(candidate.years_experience)}`}
                    onPointerEnter={() => setActive(candidate.id)}
                    onPointerLeave={() => setActive(null)}
                    onFocus={() => setActive(candidate.id)}
                    onBlur={() => setActive(null)}
                    className="absolute flex items-center justify-center size-7 -translate-1/2 rounded-full hover:z-10 focus-visible:z-10"
                    style={{ left: xOf(candidate.years_experience), top: yOf(candidate.score) }}
                  >
                    <span
                      className={cn("tick-in glow size-3.5 rounded-full bg-tone-mark text-tone-mark ring-2 ring-sheet transition-transform duration-150", active === candidate.id && "scale-140")}
                      style={{ animationDelay: `${index * 35}ms` }}
                    />
                  </Dot>
                </li>
              ))}
            </ol>
            {shown && (
              <Tip
                x={xOf(shown.years_experience) / width}
                top={yOf(shown.score) > 104 ? yOf(shown.score) - 92 : yOf(shown.score) + 18}
                value={`${displayName(shown)}, ${shown.score}`}
                label={shown.role_title}
              >
                <p className="text-faint">{formatYears(shown.years_experience)}</p>
              </Tip>
            )}
          </>
        )}
      </div>
    </div>
  );
}
