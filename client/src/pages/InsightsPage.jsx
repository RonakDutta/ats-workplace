import React from "react";
import { Page, Section, Sheet, SheetHeader } from "../components/Sheet";
import Bar from "../components/ui/Bar";
import EmptyState, { LoadError } from "../components/ui/EmptyState";
import { SkeletonRows } from "../components/ui/Skeleton";
import useLoad from "../hooks/useLoad";
import { STATUSES } from "../lib/candidates";
import { plural } from "../lib/format";
import { SCORE_TIERS } from "../lib/score";
import { getMetrics } from "../services/api";

const DAYS = 14;

export default function InsightsPage() {
  const { data, failed, retry } = useLoad(getMetrics);

  return (
    <Page>
      <Sheet>
        {failed ? (
          <LoadError what="your insights" onRetry={retry} />
        ) : !data ? (
          <>
            <SheetHeader title="Insights" />
            <SkeletonRows />
          </>
        ) : data.totals.candidates === 0 ? (
          <>
            <SheetHeader title="Insights" />
            <EmptyState title="Nothing to report yet" description="Score a few resumes and the patterns show up here." />
          </>
        ) : (
          <Insights {...data} />
        )}
      </Sheet>
    </Page>
  );
}

function Insights({ totals, skillGaps, perDay }) {
  const topGap = skillGaps[0];
  const days = fillDays(perDay);
  const recent = days.reduce((sum, day) => sum + day.count, 0);

  return (
    <>
      <SheetHeader
        title={topGap ? `${topGap.skill} is missing most often` : "Your candidates cover every skill"}
        pageTitle="Insights"
        intro={`Based on ${plural(totals.candidates, "resume")} with an average score of ${totals.average_score}.`}
      />

      {skillGaps.length > 0 && (
        <Section title="Skill gaps" hint="Must-have skills not found, out of the resumes scored for them">
          <BarList
            rows={skillGaps.map(({ skill, missing, asked }) => ({
              label: skill,
              value: missing,
              total: asked,
              text: `${missing} of ${asked}`,
            }))}
          />
        </Section>
      )}

      <Section title="Match quality" hint="How your candidates score">
        <BarList
          rows={SCORE_TIERS.map((tier) => ({
            label: tier.label,
            note: tier.range,
            value: totals[tier.id],
            total: totals.candidates,
          }))}
        />
      </Section>

      <Section title="Decisions" hint="Where everyone stands">
        <BarList rows={STATUSES.map(({ id, label }) => ({ label, value: totals[id], total: totals.candidates }))} />
      </Section>

      <Section title="Resumes per day" hint={`${recent} in the last ${DAYS} days`}>
        <DayChart days={days} />
      </Section>
    </>
  );
}

/** Each bar is filled by its share of `total`, so half full means half of them. */
function BarList({ rows }) {
  return (
    <dl className="space-y-3">
      {rows.map(({ label, note, value, total, text = value }) => (
        <div key={label} className="grid grid-cols-[minmax(0,9rem)_minmax(0,1fr)_4rem] items-center gap-4">
          <dt className="leading-tight break-words">
            {label}
            {note && <span className="block text-[14px] text-faint">{note}</span>}
          </dt>
          <dd className="contents">
            <Bar value={value} max={total} label={`${label}: ${text}`} />
            <span className="tabular-nums text-muted whitespace-nowrap">{text}</span>
          </dd>
        </div>
      ))}
    </dl>
  );
}

/** The API only returns days that had resumes, so the quiet ones are added here. */
function fillDays(rows) {
  const counts = new Map(rows.map((row) => [row.date, row.count]));
  return Array.from({ length: DAYS }, (_, index) => {
    const day = new Date();
    day.setDate(day.getDate() - (DAYS - 1 - index));
    const key = [
      day.getFullYear(),
      String(day.getMonth() + 1).padStart(2, "0"),
      String(day.getDate()).padStart(2, "0"),
    ].join("-");
    return {
      key,
      day: day.getDate(),
      label: day.toLocaleDateString(undefined, { day: "numeric", month: "long" }),
      count: counts.get(key) ?? 0,
    };
  });
}

function DayChart({ days }) {
  const max = Math.max(1, ...days.map((day) => day.count));
  return (
    <ol className="flex gap-1.5 sm:gap-2.5">
      {days.map(({ key, day, label, count }) => (
        <li key={key} title={`${label}: ${plural(count, "resume")}`} className="group flex-1 max-w-10 text-center text-[13px]">
          <div className="flex flex-col justify-end h-32 border-b border-line-strong">
            {count > 0 && (
              <>
                <span className="mb-1 tabular-nums text-muted">{count}</span>
                <div
                  className="bg-accent rounded-t-[3px] group-hover:bg-accent-hover"
                  style={{ height: `${(count / max) * 80}%` }}
                />
              </>
            )}
          </div>
          <span className="block mt-1.5 text-faint tabular-nums">
            <span className="sr-only">
              {label}: {count}
            </span>
            <span aria-hidden="true">{day}</span>
          </span>
        </li>
      ))}
    </ol>
  );
}
