import React from "react";
import { useNavigate } from "react-router-dom";
import { FileText, MoreHorizontal, PanelRight, Trash2 } from "lucide-react";
import Score from "../../components/Score";
import SkillTicks from "../../components/SkillTicks";
import { IconButton } from "../../components/ui/Button";
import Menu, { MenuItem, MenuSeparator } from "../../components/ui/Menu";
import { Checkbox, ClickableRow, Table, Td, Th } from "../../components/ui/Table";
import DecisionMenu from "./DecisionMenu";
import { candidatePath, displayName, formatYears } from "../../lib/candidates";
import { cn } from "../../lib/cn";

/**
 * Candidates as a table. A click on a row calls `onOpen` with its id.
 * `selection` adds checkboxes and `showRole` names the role of each person.
 */
export default function CandidateTable({ candidates, activeId, onOpen, actions, selection, showRole }) {
  const navigate = useNavigate();

  return (
    <Table>
      <thead>
        <tr>
          {selection && (
            <Th className="w-10 pr-1">
              <Checkbox
                label="Select everyone shown"
                checked={candidates.every(({ id }) => selection.ids.includes(id))}
                onChange={(event) => selection.set(event.target.checked ? candidates.map(({ id }) => id) : [])}
              />
            </Th>
          )}
          <Th className="w-14 @md:w-16 pr-3 @md:pr-4">Score</Th>
          <Th className="pr-0 @md:pr-4">Candidate</Th>
          {showRole && <Th className="hidden @3xl:table-cell">Role</Th>}
          <Th className="hidden @xl:table-cell w-40">Must-have skills</Th>
          <Th className="hidden @4xl:table-cell w-28">Experience</Th>
          <Th className="hidden @md:table-cell @md:w-36">Decision</Th>
          <Th className="hidden @md:table-cell w-9 pr-0">
            <span className="sr-only">Actions</span>
          </Th>
        </tr>
      </thead>
      <tbody>
        {candidates.map((candidate) => {
          const name = displayName(candidate);
          const years = formatYears(candidate.years_experience);
          return (
            <ClickableRow key={candidate.id} active={candidate.id === activeId} onOpen={() => onOpen(candidate.id)}>
              {selection && (
                <Td className="pr-1 align-top pt-3 @md:pt-2.5 @md:align-middle">
                  <Checkbox
                    label={`Select ${name}`}
                    checked={selection.ids.includes(candidate.id)}
                    onChange={() => selection.toggle(candidate.id)}
                  />
                </Td>
              )}
              <Td className="pr-3 @md:pr-4 align-top pt-3 @md:pt-2.5 @md:align-middle">
                <Score value={candidate.score} />
              </Td>
              <Td className="max-w-0 w-full pr-0 @md:pr-4">
                <button
                  type="button"
                  onClick={() => onOpen(candidate.id)}
                  className="block max-w-full @md:truncate font-semibold text-left leading-snug group-hover:text-accent break-words"
                >
                  {name}
                </button>
                <p className={cn("text-[14px] text-faint truncate", showRole ? "@3xl:hidden" : "@4xl:hidden")}>
                  {(showRole ? candidate.role_title : years) ?? "Experience not found"}
                </p>
                <div className="@md:hidden mt-1.5 flex flex-wrap items-center gap-x-3 gap-y-1">
                  <DecisionMenu candidate={candidate} onChange={actions.setStatus} />
                  <SkillTicks matched={candidate.matched_skills} missing={candidate.missing_skills} />
                </div>
              </Td>
              {showRole && (
                <Td className="hidden @3xl:table-cell text-muted">
                  <span className="block max-w-52 truncate">{candidate.role_title}</span>
                </Td>
              )}
              <Td className="hidden @xl:table-cell">
                <SkillTicks matched={candidate.matched_skills} missing={candidate.missing_skills} />
              </Td>
              <Td className="hidden @4xl:table-cell text-muted whitespace-nowrap">{years ?? <span className="text-faint">Not found</span>}</Td>
              <Td className="hidden @md:table-cell">
                <DecisionMenu candidate={candidate} onChange={actions.setStatus} />
              </Td>
              <Td className="hidden @md:table-cell pr-0">
                <Menu
                  width={190}
                  trigger={(props) => <IconButton {...props} icon={MoreHorizontal} label={`Actions for ${name}`} />}
                >
                  <MenuItem icon={PanelRight} onClick={() => onOpen(candidate.id)}>
                    Open beside list
                  </MenuItem>
                  <MenuItem icon={FileText} onClick={() => navigate(candidatePath(candidate))}>
                    Open full report
                  </MenuItem>
                  <MenuSeparator />
                  <MenuItem icon={Trash2} danger onClick={() => actions.remove([candidate])}>
                    Delete
                  </MenuItem>
                </Menu>
              </Td>
            </ClickableRow>
          );
        })}
      </tbody>
    </Table>
  );
}
