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
          <div className="relative overflow-x-auto">
            <table className="w-full min-w-[36rem] table-fixed text-left align-top">
              <thead>
                <tr className="border-b border-line-strong">
                  <td className="w-28 sm:w-40" />
                  {people.map((person) => (
                    <th key={person.id} scope="col" className="pb-4 pr-6 align-bottom font-normal">
                      <Link to={candidatePath(person)} className="font-display text-[21px] leading-tight font-bold hover:text-accent break-words">
                        {displayName(person)}
                      </Link>
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody className="divide-y divide-line">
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
      <th scope="row" className="py-3 pr-4 align-top font-normal text-muted">
        {label}
      </th>
      {people.map((person) => (
        <td key={person.id} className="py-3 pr-6 align-top">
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
        <th scope="colgroup" colSpan={people.length + 1} className="pt-8 pb-2 font-display text-[18px] font-bold">
          {title}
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
