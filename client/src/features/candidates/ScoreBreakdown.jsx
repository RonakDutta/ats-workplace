import React from "react";
import Bar from "../../components/ui/Bar";

/** The two halves of a score and how much each one counted. */
export default function ScoreBreakdown({ breakdown }) {
  const skillShare = Math.round(breakdown.keyword_weight * 100);
  const parts = [
    { label: "Skills found", value: breakdown.keyword_score, share: skillShare },
    { label: "Overall similarity", value: breakdown.semantic_score, share: 100 - skillShare },
  ];

  return (
    <dl className="space-y-4 max-w-md">
      {parts.map(({ label, value, share }) => (
        <div key={label}>
          <div className="flex justify-between gap-4 mb-1.5">
            <dt className="min-w-0">
              {label} <span className="text-faint whitespace-nowrap">counts for {share}%</span>
            </dt>
            <dd className="font-semibold tabular-nums shrink-0">{value}</dd>
          </div>
          <Bar value={value} label={`${label}: ${value} out of 100`} />
        </div>
      ))}
    </dl>
  );
}
