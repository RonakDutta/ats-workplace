import React from "react";
import { Section } from "../../components/Card";
import { ScoreSummary } from "../../components/Score";
import { ChoiceGroup } from "../../components/ui/ChoicePicker";
import Evidence from "./Evidence";
import ScoreBreakdown from "./ScoreBreakdown";
import SkillGroup from "./SkillGroup";
import { STATUSES, askedSkills, formatYears, statusLabel } from "../../lib/candidates";
import { formatDate } from "../../lib/format";
import { tierFor } from "../../lib/score";

export function Contact({ candidate }) {
  const { email, phone } = candidate;
  if (!email && !phone) return null;
  return (
    <p className="flex flex-wrap gap-x-4 text-[14.5px]">
      {email && (
        <a href={`mailto:${email}`} className="link break-all">
          {email}
        </a>
      )}
      {phone && (
        <a href={`tel:${phone.replace(/[^\d+]/g, "")}`} className="link">
          {phone}
        </a>
      )}
    </p>
  );
}

/** Everything known about one candidate. Used beside the list and on the full page. */
export default function CandidateReport({ candidate, onStatus, notes }) {
  const { found, missing } = askedSkills(candidate);
  const others = (candidate.all_candidate_skills ?? []).filter((skill) => !found.includes(skill) && !missing.includes(skill));
  const years = formatYears(candidate.years_experience);

  return (
    <div className="space-y-8 print:space-y-0">
      <ScoreSummary score={candidate.score} label={tierFor(candidate.score).label} summary={candidate.ai_summary}>
        <p className="hidden print:block">Decision: {statusLabel(candidate.status)}</p>
        {candidate.is_outdated && (
          <p className="tone-yellow text-[14px] font-medium text-tone-ink">
            The job description has changed since this was scored. Score again from the role page.
          </p>
        )}
      </ScoreSummary>

      <div className="print:hidden">
        <ChoiceGroup label="Decision" options={STATUSES} value={candidate.status} onChange={onStatus} />
      </div>

      {notes}

      {missing.length > 0 && (
        <Section title="Not on the resume">
          <SkillGroup label="Must have" skills={candidate.missing_skills ?? []} tone="tone-pink" />
          <SkillGroup label="Nice to have" skills={candidate.missing_preferred ?? []} tone="tone-pink" />
        </Section>
      )}

      <Section title="Found on the resume" hint="The line that shows each skill">
        <Evidence skills={found} evidence={candidate.evidence} />
      </Section>

      {(years || others.length > 0) && (
        <Section title="Background">
          {years && (
            <p className="mb-4 print:mb-2">
              <span className="font-semibold">About {years.toLowerCase()} of experience.</span>
              {candidate.required_years != null && ` The job asks for ${candidate.required_years}.`}
            </p>
          )}
          <SkillGroup label="Also knows" skills={others} />
        </Section>
      )}

      <Section title="How the score adds up">
        {candidate.breakdown ? (
          <ScoreBreakdown breakdown={candidate.breakdown} />
        ) : (
          <p className="text-muted">
            This resume was scored by an earlier version, which did not keep the details. Upload it again to see them.
          </p>
        )}
      </Section>

      <p className="text-[14px] text-faint break-all">
        {candidate.filename}, added {formatDate(candidate.created_at)}
      </p>
    </div>
  );
}
