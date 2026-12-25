import React from "react";
import { Link, useNavigate } from "react-router-dom";
import { FileText, MoreHorizontal } from "lucide-react";
import Score from "../../components/Score";
import SkillTicks from "../../components/SkillTicks";
import { IconButton } from "../../components/ui/Button";
import Menu from "../../components/ui/Menu";
import { ClickableRow, Table, Td, Th } from "../../components/ui/Table";
import JobMenuItems from "./JobMenuItems";
import StageMenu from "./StageMenu";

export default function JobTable({ jobs, onStage }) {
  const navigate = useNavigate();
  return (
    <Table>
      <thead>
        <tr>
          <Th className="w-16">Score</Th>
          <Th>Job</Th>
          <Th className="hidden @2xl:table-cell w-40">Must-have skills</Th>
          <Th className="hidden @3xl:table-cell w-48">Resume</Th>
          <Th className="@md:w-32">Stage</Th>
          <Th className="hidden @md:table-cell w-9 pr-0">
            <span className="sr-only">Actions</span>
          </Th>
        </tr>
      </thead>
      <tbody>
        {jobs.map((job) => (
          <ClickableRow key={job.id} onOpen={() => navigate(`/job/${job.id}`)}>
            <Td>
              <Score value={job.score} />
            </Td>
            <Td className="max-w-0 w-full">
              <Link to={`/job/${job.id}`} className="block @md:truncate text-[16px] font-semibold group-hover:text-accent">
                {job.title}
              </Link>
              <p className="@max-md:hidden text-[14px] text-faint truncate">
                {job.tips?.[0] ? `Next: ${job.tips[0].title}` : job.score == null ? "Not checked yet" : "Nothing to fix"}
              </p>
            </Td>
            <Td className="hidden @2xl:table-cell">
              <SkillTicks matched={job.matched_skills} missing={job.missing_skills} />
            </Td>
            <Td className="hidden @3xl:table-cell text-muted">
              {job.resume_name && (
                <span className="flex items-center gap-2">
                  <FileText className="size-4 shrink-0 text-faint" />
                  <span className="truncate max-w-40">{job.resume_name}</span>
                </span>
              )}
            </Td>
            <Td>
              <StageMenu job={job} onChange={onStage} />
            </Td>
            <Td className="hidden @md:table-cell pr-0">
              <Menu
                width={176}
                trigger={(props) => <IconButton {...props} icon={MoreHorizontal} label={`Actions for ${job.title}`} />}
              >
                <JobMenuItems job={job} />
              </Menu>
            </Td>
          </ClickableRow>
        ))}
      </tbody>
    </Table>
  );
}
