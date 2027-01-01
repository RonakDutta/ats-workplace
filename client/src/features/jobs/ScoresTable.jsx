import React from "react";
import { Link, useNavigate } from "react-router-dom";
import { MoreHorizontal } from "lucide-react";
import Initials from "../../components/Initials";
import { ScoreMeter, SkillCount } from "../../components/Score";
import { IconButton } from "../../components/ui/Button";
import Menu from "../../components/ui/Menu";
import { ClickableRow, Table, Td, Th } from "../../components/ui/Table";
import JobMenuItems from "./JobMenuItems";
import { formatDate } from "../../lib/format";
import { companyOf } from "../../lib/jobs";

/** Every job a resume was scored against. */
export default function ScoresTable({ jobs }) {
  const navigate = useNavigate();
  return (
    <Table>
      <thead>
        <tr>
          <Th>Job</Th>
          <Th className="w-20 @md:w-32">Score</Th>
          <Th className="hidden @2xl:table-cell w-32">Must-haves</Th>
          <Th className="hidden @3xl:table-cell w-48">Resume</Th>
          <Th className="hidden @4xl:table-cell w-32">Added</Th>
          <Th className="w-12 px-1">
            <span className="sr-only">Actions</span>
          </Th>
        </tr>
      </thead>
      <tbody>
        {jobs.map((job) => (
          <ClickableRow key={job.id} onOpen={() => navigate(`/scores/${job.id}`)}>
            <Td className="max-w-0 @max-lg:w-full">
              <span className="flex items-center gap-3">
                <Initials name={companyOf(job.title)} className="@max-lg:hidden" />
                <span className="min-w-0">
                  <Link to={`/scores/${job.id}`} className="block @lg:truncate break-words font-medium group-hover:text-accent">
                    {job.title}
                  </Link>
                  {job.resume_name && <span className="@3xl:hidden block truncate text-[13px] text-faint">{job.resume_name}</span>}
                </span>
              </span>
            </Td>
            <Td>
              <ScoreMeter value={job.score} />
            </Td>
            <Td className="hidden @2xl:table-cell">
              <SkillCount report={job} />
            </Td>
            <Td className="hidden @3xl:table-cell text-muted">
              <span className="block truncate max-w-40">{job.resume_name ?? "–"}</span>
            </Td>
            <Td className="hidden @4xl:table-cell text-faint whitespace-nowrap">{formatDate(job.created_at)}</Td>
            <Td className="px-1 py-1">
              <Menu width={160} trigger={(props) => <IconButton {...props} icon={MoreHorizontal} label={`Actions for ${job.title}`} />}>
                <JobMenuItems job={job} />
              </Menu>
            </Td>
          </ClickableRow>
        ))}
      </tbody>
    </Table>
  );
}
