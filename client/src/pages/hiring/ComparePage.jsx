import React from "react";
import { Link, useParams, useSearchParams } from "react-router-dom";
import { ScoreMeter } from "../../components/Score";
import { Page, PageHeader, PageStatus } from "../../components/Page";
import Badge from "../../components/ui/Badge";
import Card from "../../components/ui/Card";
import ChoiceMenu from "../../components/ui/ChoiceMenu";
import EmptyState from "../../components/ui/EmptyState";
import useCandidateActions from "../../features/candidates/useCandidateActions";
import useLoad from "../../hooks/useLoad";
import { SORTS, STATUSES, candidatePath, displayName, formatYears } from "../../lib/candidates";
import { getRoleById } from "../../services/api";

/** Every value of some list columns across the people compared, without repeats. */
const collect = (people, ...columns) => [...new Set(people.flatMap((person) => columns.flatMap((column) => person[column] ?? [])))];

export default function ComparePage() {
  const { roleId } = useParams();
  const [params] = useSearchParams();
  const { data, failed, setData, retry } = useLoad(getRoleById, roleId);
  const { setStatus } = useCandidateActions((update) => setData((current) => ({ ...current, candidates: update(current.candidates) })));
  if (!data) return <PageStatus title="Compare" failed={failed} what="the comparison" onRetry={retry} />;

  const ids = (params.get("ids") ?? "").split(",");
  const people = data.candidates.filter(({ id }) => ids.includes(String(id))).sort(SORTS.score.compare);

  return (
    <Page>
      <PageHeader
        crumbs={[
          { to: "/roles", label: "Roles" },
          { to: `/roles/${roleId}`, label: data.role.title },
        ]}
        title="Compare"
      />
      <Card flush>
        {people.length < 2 ? (
          <EmptyState title="Pick at least two people" description="Tick them in the list of this role, then choose Compare." />
        ) : (
          <div tabIndex={0} role="region" aria-label="Candidate comparison" className="relative overflow-x-auto overscroll-x-contain rounded-lg">
            <table style={{ minWidth: `${people.length * 11 + 7}rem` }} className="w-full table-fixed border-separate border-spacing-0 text-left">
              <thead>
                <tr>
                  <td className="sticky left-0 z-10 w-28 sm:w-44 bg-sunken border-b border-line" />
                  {people.map((person) => (
                    <th key={person.id} scope="col" className="px-4 py-3 bg-sunken border-b border-line font-semibold">
                      <Link to={candidatePath(person)} className="hover:text-accent break-words">
                        {displayName(person)}
                      </Link>
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                <Row label="Score" people={people} render={(person) => <ScoreMeter value={person.score} />} />
                <Row
                  label="Decision"
                  people={people}
                  render={(person) => (
                    <ChoiceMenu label={`Decision for ${displayName(person)}`} options={STATUSES} value={person.status} onChange={(status) => setStatus([person], status)} />
                  )}
                />
                <Row label="Experience" people={people} render={(person) => formatYears(person.years_experience) ?? "Not found"} />
                <Row label="Summary" people={people} render={(person) => <span className="text-muted">{person.ai_summary}</span>} />
                <SkillRows title="Must have" people={people} matched="matched_skills" missing="missing_skills" />
                <SkillRows title="Nice to have" people={people} matched="matched_preferred" missing="missing_preferred" />
              </tbody>
            </table>
          </div>
        )}
      </Card>
    </Page>
  );
}

function Row({ label, people, render }) {
  return (
    <tr className="group">
      <th scope="row" className="sticky left-0 z-10 px-4 py-2.5 align-top font-normal text-muted bg-sheet border-b border-line group-last:border-b-0 break-words">
        {label}
      </th>
      {people.map((person) => (
        <td key={person.id} className="px-4 py-2.5 align-top border-b border-line group-last:border-b-0">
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
        <th scope="colgroup" colSpan={people.length + 1} className="h-9 px-4 bg-sunken border-b border-line text-[12.5px] font-medium text-faint">
          <span className="sticky left-4">{title}</span>
        </th>
      </tr>
      {skills.map((skill) => (
        <Row
          key={skill}
          label={skill}
          people={people}
          render={(person) => {
            const found = person[matched]?.includes(skill);
            return (
              <Badge tone={found ? "tone-good" : "tone-plain"} dot>
                {found ? "Found" : "Missing"}
              </Badge>
            );
          }}
        />
      ))}
    </>
  );
}
