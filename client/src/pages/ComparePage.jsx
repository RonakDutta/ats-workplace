import React from "react";
import { Link, useParams, useSearchParams } from "react-router-dom";
import { Check, Minus } from "lucide-react";
import { Page, PageHeader } from "../components/Page";
import PageStatus from "../components/PageStatus";
import Score from "../components/Score";
import DecisionMenu from "../features/candidates/DecisionMenu";
import useCandidateActions from "../features/candidates/useCandidateActions";
import useLoad from "../hooks/useLoad";
import { cn } from "../lib/cn";
import { SORTS, candidatePath, displayName, formatYears } from "../lib/candidates";
import { getRoleById } from "../services/api";

/** Every value of a list column across the people compared, without repeats. */
const collect = (people, ...columns) => [
  ...new Set(people.flatMap((person) => columns.flatMap((column) => person[column] ?? []))),
];

export default function ComparePage() {
  const { roleId } = useParams();
  const [params] = useSearchParams();
  const { data, failed, setData, retry } = useLoad(getRoleById, roleId);

  const { setStatus } = useCandidateActions((update) =>
    setData((current) => ({ ...current, candidates: update(current.candidates) })),
  );

  if (!data) {
    return (
      <Page>
        <PageHeader title="Side by side" />
        <PageStatus failed={failed} what="the comparison" onRetry={retry} />
      </Page>
    );
  }

  const ids = (params.get("ids") ?? "").split(",");
  const people = data.candidates.filter(({ id }) => ids.includes(String(id))).sort(SORTS.score.compare);

  return (
    <Page>
      <PageHeader
        back={{ to: `/role/${roleId}`, label: data.role.title }}
        title="Side by side"
        intro={people.length < 2 && "Pick at least two people on the role page to compare them."}
      />
      {people.length > 1 && (
        <div
          tabIndex={0}
          role="region"
          aria-label="Candidate comparison"
          className="relative -mx-4 sm:mx-0 px-4 sm:px-0 overflow-x-auto overscroll-x-contain pb-2"
        >
          <table
            style={{ minWidth: `${people.length * 11 + 6.5}rem` }}
            className="w-full table-fixed border-separate border-spacing-0 text-left align-top"
          >
            <thead>
              <tr>
                <td className="sticky left-0 z-10 w-26 sm:w-40 bg-sheet border-b border-line-strong" />
                {people.map((person) => (
                  <th key={person.id} scope="col" className="min-w-44 pb-4 pl-4 pr-4 sm:pl-0 sm:pr-6 align-bottom font-normal border-b border-line-strong">
                    <Link to={candidatePath(person)} className="font-display text-[19px] sm:text-[21px] leading-tight font-bold hover:text-accent break-words">
                      {displayName(person)}
                    </Link>
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              <Row label="Match" people={people} render={(person) => <Score value={person.score} />} />
              <Row
                label="Decision"
                people={people}
                render={(person) => <DecisionMenu candidate={person} onChange={setStatus} />}
              />
              <Row
                label="Experience"
                people={people}
                render={(person) => formatYears(person.years_experience) ?? "Not found"}
              />
              <Row
                label="Summary"
                people={people}
                render={(person) => person.ai_summary}
              />
              <SkillRows title="Must have" people={people} matched="matched_skills" missing="missing_skills" />
              <SkillRows title="Nice to have" people={people} matched="matched_preferred" missing="missing_preferred" />
            </tbody>
          </table>
        </div>
      )}
    </Page>
  );
}

function Row({ label, people, render }) {
  return (
    <tr>
      <th scope="row" className="sticky left-0 z-10 py-3 pr-3 sm:pr-4 align-top font-normal text-muted bg-sheet border-b border-line border-r sm:border-r-0 break-words">
        {label}
      </th>
      {people.map((person) => (
        <td key={person.id} className="py-3 pl-4 pr-4 sm:pl-0 sm:pr-6 align-top border-b border-line">
          {render(person)}
        </td>
      ))}
    </tr>
  );
}

function SkillRows({ title, people, matched, missing }) {
  const skills = collect(people, matched, missing).sort();
  if (skills.length === 0) return null;

  return (
    <>
      <tr>
        <th scope="colgroup" colSpan={people.length + 1} className="pt-8 pb-2 font-display text-[18px] font-bold border-b border-line">
          <span className="sticky left-0 inline-block">{title}</span>
        </th>
      </tr>
      {skills.map((skill) => (
        <Row
          key={skill}
          label={skill}
          people={people}
          render={(person) => <Found yes={person[matched]?.includes(skill)} />}
        />
      ))}
    </>
  );
}

function Found({ yes }) {
  const Icon = yes ? Check : Minus;
  return (
    <span
      className={cn(
        "inline-flex items-center gap-1.5 text-tone-ink font-medium",
        yes ? "tone-green" : "tone-pink",
      )}
    >
      <Icon className="size-4" />
      {yes ? "Found" : "Not found"}
    </span>
  );
}
