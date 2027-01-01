import React from "react";
import { Link, useNavigate } from "react-router-dom";
import { FileText, MoreHorizontal } from "lucide-react";
import Initials from "../../components/Initials";
import { ScoreMeter } from "../../components/Score";
import { Page, PageHeader, PageStatus } from "../../components/Page";
import { IconButton } from "../../components/ui/Button";
import Card from "../../components/ui/Card";
import Menu from "../../components/ui/Menu";
import { ClickableRow, Table, Td, Th } from "../../components/ui/Table";
import AddResumes from "../../features/resumes/AddResumes";
import ResumeMenuItems from "../../features/resumes/ResumeMenuItems";
import useResumeActions from "../../features/resumes/useResumeActions";
import useLoad from "../../hooks/useLoad";
import { REFRESH, announce } from "../../lib/events";
import { formatDate } from "../../lib/format";
import { average } from "../../lib/stats";
import { getAllJobs, getAllResumes } from "../../services/api";

const load = async () => {
  const [resumes, jobs] = await Promise.all([getAllResumes(), getAllJobs()]);
  return { resumes, jobs };
};

const refresh = () => announce(REFRESH);

/** Every resume, and how it does on average. */
export default function ResumesPage() {
  const navigate = useNavigate();
  const { data, failed, retry } = useLoad(load);
  const actions = useResumeActions();
  if (!data) return <PageStatus title="My resumes" failed={failed} what="your resumes" onRetry={retry} />;

  const { resumes, jobs } = data;
  const scoresOf = (resume) =>
    jobs.flatMap(({ scores }) => scores.filter(({ resume_id, score }) => resume_id === resume.id && score !== null).map(({ score }) => score));

  return (
    <Page>
      <PageHeader title="My resumes" intro="Keep one, or one for each kind of job. Open a resume to see its health check." />
      {resumes.length === 0 ? (
        <AddResumes onAdded={refresh} title="Drop your resume here" />
      ) : (
        <div className="space-y-3">
          <Card flush>
            <Table>
              <thead>
                <tr>
                  <Th>Resume</Th>
                  <Th className="w-20 @md:w-36">
                    Average<span className="@max-md:hidden"> score</span>
                  </Th>
                  <Th className="hidden @2xl:table-cell w-32">Jobs scored</Th>
                  <Th className="hidden @2xl:table-cell w-28">Skills</Th>
                  <Th className="hidden @3xl:table-cell w-32">Updated</Th>
                  <Th className="w-12 px-1">
                    <span className="sr-only">Actions</span>
                  </Th>
                </tr>
              </thead>
              <tbody>
                {resumes.map((resume) => {
                  const scores = scoresOf(resume);
                  return (
                    <ClickableRow key={resume.id} onOpen={() => navigate(`/resumes/${resume.id}`)}>
                      <Td className="max-w-0 @max-lg:w-full">
                        <span className="flex items-center gap-3">
                          <Initials name={resume.name} icon={FileText} className="@max-lg:hidden" />
                          <span className="min-w-0">
                            <Link to={`/resumes/${resume.id}`} className="block @lg:truncate break-words font-medium group-hover:text-accent">
                              {resume.name}
                            </Link>
                            <span className="block truncate text-[13px] text-faint">{resume.filename}</span>
                          </span>
                        </span>
                      </Td>
                      <Td>
                        <ScoreMeter value={average(scores)} />
                      </Td>
                      <Td className="hidden @2xl:table-cell text-muted tabular-nums">{scores.length}</Td>
                      <Td className="hidden @2xl:table-cell text-muted tabular-nums">{resume.skills.length}</Td>
                      <Td className="hidden @3xl:table-cell text-faint whitespace-nowrap">{formatDate(resume.updated_at)}</Td>
                      <Td className="px-1 py-1">
                        <Menu
                          width={208}
                          trigger={(props) => <IconButton {...props} icon={MoreHorizontal} label={`Actions for ${resume.name}`} disabled={actions.replacing} />}
                        >
                          <ResumeMenuItems resume={resume} actions={actions} />
                        </Menu>
                      </Td>
                    </ClickableRow>
                  );
                })}
              </tbody>
            </Table>
          </Card>
          <AddResumes onAdded={refresh} compact title="Add another resume" />
        </div>
      )}
    </Page>
  );
}
