import React from "react";
import { Link, useNavigate } from "react-router-dom";
import { Trash2 } from "lucide-react";
import Initials from "../../components/Initials";
import { ScoreMeter, SkillCount } from "../../components/Score";
import { IconButton } from "../../components/ui/Button";
import ChoiceMenu from "../../components/ui/ChoiceMenu";
import { Checkbox, ClickableRow, Table, Td, Th } from "../../components/ui/Table";
import { STATUSES, candidatePath, displayName, formatYears } from "../../lib/candidates";
import { cn } from "../../lib/cn";

/** Candidates as a table. `selection` adds checkboxes and `showRole` names the role of each person. */
export default function CandidateTable({ candidates, actions, selection, showRole }) {
  const navigate = useNavigate();

  return (
    <Table>
      <thead>
        <tr>
          {selection && (
            <Th className="w-10 pl-2 pr-0">
              <Checkbox
                label="Select everyone shown"
                checked={candidates.every(({ id }) => selection.ids.includes(id))}
                onChange={(event) => selection.set(event.target.checked ? candidates.map(({ id }) => id) : [])}
              />
            </Th>
          )}
          <Th className={cn(selection && "pl-2")}>Candidate</Th>
          <Th className="w-20 @md:w-32">Score</Th>
          {showRole && <Th className="hidden @4xl:table-cell w-56">Role</Th>}
          <Th className="hidden @2xl:table-cell w-28">Must-haves</Th>
          <Th className="hidden @3xl:table-cell w-28">Experience</Th>
          <Th className="hidden @lg:table-cell w-36">Decision</Th>
          <Th className="hidden @lg:table-cell w-12 px-1">
            <span className="sr-only">Delete</span>
          </Th>
        </tr>
      </thead>
      <tbody>
        {candidates.map((candidate) => {
          const name = displayName(candidate);
          const years = formatYears(candidate.years_experience);
          const decision = (
            <ChoiceMenu
              label={`Decision for ${name}`}
              options={STATUSES}
              value={candidate.status}
              onChange={(status) => actions.setStatus([candidate], status)}
            />
          );
          return (
            <ClickableRow key={candidate.id} onOpen={() => navigate(candidatePath(candidate))}>
              {selection && (
                <Td className="pl-2 pr-0 @max-lg:align-top">
                  <Checkbox label={`Select ${name}`} checked={selection.ids.includes(candidate.id)} onChange={() => selection.toggle(candidate.id)} />
                </Td>
              )}
              <Td className={cn("max-w-0 @max-lg:w-full", selection && "pl-2")}>
                <span className="flex items-center gap-3">
                  <Initials name={name} className="@max-lg:hidden" />
                  <span className="min-w-0">
                    <Link to={candidatePath(candidate)} className="block @lg:truncate break-words font-medium group-hover:text-accent">
                      {name}
                    </Link>
                    {showRole && <span className="@4xl:hidden block truncate text-[13px] text-faint">{candidate.role_title}</span>}
                  </span>
                </span>
                <div className="@lg:hidden mt-1">{decision}</div>
              </Td>
              <Td className="@max-lg:align-top">
                <ScoreMeter value={candidate.score} />
              </Td>
              {showRole && (
                <Td className="hidden @4xl:table-cell text-muted">
                  <span className="block max-w-48 truncate">{candidate.role_title}</span>
                </Td>
              )}
              <Td className="hidden @2xl:table-cell">
                <SkillCount report={candidate} />
              </Td>
              <Td className="hidden @3xl:table-cell text-muted whitespace-nowrap">{years ?? <span className="text-faint">–</span>}</Td>
              <Td className="hidden @lg:table-cell py-1">{decision}</Td>
              <Td className="hidden @lg:table-cell px-1 py-1">
                <IconButton icon={Trash2} label={`Delete ${name}`} onClick={() => actions.remove([candidate])} />
              </Td>
            </ClickableRow>
          );
        })}
      </tbody>
    </Table>
  );
}
