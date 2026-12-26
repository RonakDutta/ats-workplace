import React from "react";
import Card from "../components/Card";
import { Page, PageHeader } from "../components/Page";
import PageStatus from "../components/PageStatus";
import Bar from "../components/ui/Bar";
import EmptyState from "../components/ui/EmptyState";
import useLoad from "../hooks/useLoad";
import { STATUSES } from "../lib/candidates";
import { plural } from "../lib/format";
import { SCORE_TIERS } from "../lib/score";
import { getMetrics } from "../services/api";

const DAYS = 14;

export default function InsightsPage() {
  const { data, failed, retry } = useLoad(getMetrics);

  if (data?.totals.candidates > 0) return <Insights {...data} />;
  return (
    <Page>
      <PageHeader title="Insights" />
      {data ? (
        <EmptyState title="Nothing to report yet" description="Score a few resumes and the patterns show up here." />
      ) : (
        <PageStatus failed={failed} what="your insights" onRetry={retry} />
      )}
    </Page>
  );
}

function Insights({ totals, skillGaps, perDay }) {
  const topGap = skillGaps[0];
  const days = fillDays(perDay);
  const recent = days.reduce((sum, day) => sum + day.count, 0);

  return (
    <Page>
      <PageHeader
        title="Insights"
        intro={
          <>
            <span className="font-semibold text-ink">
              {topGap ? `${topGap.skill} is missing most often.` : "Your candidates cover every skill."}
            </span>{" "}
            {plural(totals.candidates, "resume")} scored, {totals.average_score} on average.
          </>
        }
      />

      <div className="grid grid-cols-1 gap-4 @3xl:grid-cols-2">
        <Card title="Match quality" hint="How your candidates score">
          <BarList
            rows={SCORE_TIERS.map((tier) => ({
              label: tier.label,
              note: tier.range,
              value: totals[tier.id],
              tone: tier.tone,
              total: totals.candidates,
            }))}
          />
        </Card>

        <Card title="Decisions" hint="Where everyone stands">
          <BarList rows={STATUSES.map(({ id, label, tone }) => ({ label, tone, value: totals[id], total: totals.candidates }))} />
        </Card>

        {skillGaps.length > 0 && (
          <Card title="Skill gaps" hint="Must-have skills not found, out of the resumes scored for them">
            <BarList
              rows={skillGaps.map(({ skill, missing, asked }) => ({
                label: skill,
                tone: "tone-pink",
                value: missing,
                total: asked,
                text: `${missing} of ${asked}`,
              }))}
            />
          </Card>
        )}

        <Card title="Resumes per day" hint={`${recent} in the last ${DAYS} days`}>
          <DayChart days={days} />
        </Card>
      </div>
    </Page>
  );
}

/** Each bar is filled by its share of `total`, so half full means half of them. */
function BarList({ rows }) {
  return (
    <dl className="space-y-3.5 sm:space-y-3">
      {rows.map(({ label, note, tone, value, total, text = value }) => (
        <div
          key={label}
          className="grid grid-cols-[minmax(0,1fr)_auto] gap-x-3 gap-y-1.5 items-center sm:grid-cols-[minmax(0,9rem)_minmax(0,1fr)_4rem] sm:gap-4"
        >
          <dt className="leading-tight break-words min-w-0">
            {label}
            {note && <span className="ml-1.5 sm:ml-0 sm:block text-[13.5px] sm:text-[14px] text-faint">{note}</span>}
          </dt>
          <dd className="tabular-nums text-muted whitespace-nowrap sm:order-3">{text}</dd>
          <dd className="col-span-2 sm:col-span-1 sm:order-2">
            <Bar value={value} max={total} tone={tone} label={`${label}: ${text}`} />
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
    <div className="overflow-x-auto overscroll-x-contain pb-1 -mx-1 px-1">
      <ol className="flex gap-1.5 sm:gap-2.5 min-w-[22rem] sm:min-w-0">
        {days.map(({ key, day, label, count }) => (
          <li key={key} title={`${label}: ${plural(count, "resume")}`} className="group flex-1 min-w-5 max-w-10 text-center text-[12.5px] sm:text-[13px]">
            <div className="flex flex-col justify-end h-32 border-b border-line-strong">
              {count > 0 && (
                <>
                  <span className="mb-1 tabular-nums text-muted">{count}</span>
                  <div
                    className="tone-blue bg-tone-mark rounded-t-[3px] group-hover:bg-accent"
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
    </div>
  );
}
