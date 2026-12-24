import React from "react";
import { Link } from "react-router-dom";
import { ChevronRight } from "lucide-react";
import Card from "../components/Card";
import { Columns, Page, PageHeader } from "../components/Page";
import PageStatus from "../components/PageStatus";
import { ButtonLink } from "../components/ui/Button";
import CandidateList from "../features/candidates/CandidateList";
import useLoad from "../hooks/useLoad";
import { formatDate, plural } from "../lib/format";
import { firstName } from "../lib/session";
import { getAllCandidates, getAllRoles } from "../services/api";

const REVIEW_LIMIT = 5;

const loadHome = async () => {
  const [roles, candidates] = await Promise.all([getAllRoles(), getAllCandidates()]);
  return { roles, candidates };
};

/** Home for a recruiter: who to look at next, and every open role. */
export default function HomePage() {
  const { data, failed, retry } = useLoad(loadHome);

  if (!data) {
    return (
      <Page>
        <PageHeader title={`Hi ${firstName() || "there"}`} pageTitle="Home" />
        <PageStatus failed={failed} what="your roles" onRetry={retry} />
      </Page>
    );
  }
  return <Page>{data.roles.length === 0 ? <Welcome /> : <Briefing {...data} />}</Page>;
}

function headline(candidates, waiting) {
  if (candidates.length === 0) return "Your roles are ready for resumes";
  if (waiting.length === 0) return "Everyone has been reviewed";
  return `${plural(waiting.length, "candidate")} ${waiting.length === 1 ? "needs" : "need"} your review`;
}

function Briefing({ roles, candidates }) {
  const waiting = candidates.filter((candidate) => candidate.status === "new");
  const shortlisted = candidates.filter((candidate) => candidate.status === "shortlisted");
  const roleList = <RoleList roles={roles} />;

  return (
    <>
      <PageHeader
        title={headline(candidates, waiting)}
        pageTitle="Home"
        intro={
          candidates.length > 0 &&
          `You have scored ${plural(candidates.length, "resume")} across ${plural(roles.length, "role")} and shortlisted ${shortlisted.length || "no one yet"}.`
        }
      />
      {waiting.length === 0 ? (
        roleList
      ) : (
        <Columns side={roleList}>
          <Card title="Review next" hint="Best matches first">
            <CandidateList candidates={waiting.slice(0, REVIEW_LIMIT)} showRole showSummary />
            {waiting.length > REVIEW_LIMIT && (
              <Link to="/candidates?status=new" className="link inline-block mt-4">
                See all {waiting.length} to review
              </Link>
            )}
          </Card>
        </Columns>
      )}
    </>
  );
}

function RoleList({ roles }) {
  return (
    <Card title="Your roles">
      <ul className="-mx-3 space-y-1">
        {roles.map((role) => (
          <li
            key={role.id}
            className="relative flex items-center gap-3 p-3 rounded-2xl transition-colors duration-150 hover:bg-hover"
          >
            <div className="flex-1 min-w-0">
              <Link to={`/role/${role.id}`} className="font-semibold break-words after:absolute after:inset-0">
                {role.title}
              </Link>
              <p className="text-[15px] text-faint">{describeRole(role)}</p>
            </div>
            <ChevronRight className="size-4 shrink-0 text-faint" />
          </li>
        ))}
      </ul>
    </Card>
  );
}

function describeRole(role) {
  if (role.candidate_count === 0) return `No resumes yet, added ${formatDate(role.created_at)}`;
  return [
    plural(role.candidate_count, "resume"),
    role.new_count > 0 && `${role.new_count} to review`,
    role.shortlisted_count > 0 && `${role.shortlisted_count} shortlisted`,
  ]
    .filter(Boolean)
    .join(" · ");
}

const STEPS = [
  ["Paste a job description", "The skills it asks for become the checklist. Extras count for less than must-haves."],
  ["Add resumes as PDFs", "Each one is read, scored and matched to the lines that show each skill."],
  ["Decide", "Read each report, compare people side by side and build your shortlist."],
];

function Welcome() {
  return (
    <>
      <PageHeader
        title={`Welcome, ${firstName() || "there"}`}
        pageTitle="Home"
        intro="Start with one role. It takes about two minutes to see your first ranking."
        actions={
          <ButtonLink to="/new" variant="primary">
            Create your first role
          </ButtonLink>
        }
      />
      <ol className="grid gap-5 md:grid-cols-3">
        {STEPS.map(([title, body], index) => (
          <li key={title}>
            <Card className="h-full">
              <span className="flex items-center justify-center size-9 rounded-full bg-accent-soft text-accent font-bold">
                {index + 1}
              </span>
              <h2 className="mt-5 text-[19px] font-bold tracking-tight">{title}</h2>
              <p className="mt-1.5 text-muted">{body}</p>
            </Card>
          </li>
        ))}
      </ol>
    </>
  );
}
