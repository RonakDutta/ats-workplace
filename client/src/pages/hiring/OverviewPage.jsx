import React from "react";
import { Link } from "react-router-dom";
import { Plus } from "lucide-react";
import { Page, PageHeader, PageStatus } from "../../components/Page";
import { ButtonLink } from "../../components/ui/Button";
import Card from "../../components/ui/Card";
import EmptyState from "../../components/ui/EmptyState";
import Stats from "../../components/ui/Stat";
import CandidateCharts from "../../features/candidates/CandidateCharts";
import CandidateTable from "../../features/candidates/CandidateTable";
import useCandidateActions from "../../features/candidates/useCandidateActions";
import useLoad from "../../hooks/useLoad";
import { SORTS } from "../../lib/candidates";
import { plural } from "../../lib/format";
import { firstName } from "../../lib/session";
import { average } from "../../lib/stats";
import { getAllCandidates, getAllRoles } from "../../services/api";

const REVIEW_LIMIT = 5;

const load = async () => {
  const [roles, candidates] = await Promise.all([getAllRoles(), getAllCandidates()]);
  return { roles, candidates };
};

const newRole = (label = "New role") => (
  <ButtonLink to="/roles/new" variant="primary">
    <Plus className="size-4" />
    {label}
  </ButtonLink>
);

/** Home for a recruiter: who to look at next, and how hiring is going. */
export default function OverviewPage() {
  const { data, failed, setData, retry } = useLoad(load);
  if (!data) return <PageStatus title="Overview" failed={failed} what="your roles" onRetry={retry} />;
  if (data.roles.length === 0) return <Welcome />;
  return <Overview {...data} setList={(update) => setData((current) => ({ ...current, candidates: update(current.candidates) }))} />;
}

function Overview({ roles, candidates, setList }) {
  const actions = useCandidateActions(setList);
  const waiting = candidates.filter(({ status }) => status === "new").sort(SORTS.score.compare);
  const shortlisted = candidates.filter(({ status }) => status === "shortlisted");

  return (
    <Page>
      <PageHeader title="Overview" intro={`${plural(candidates.length, "candidate")} across ${plural(roles.length, "role")}.`} actions={newRole()} />
      <div className="space-y-4">
        {candidates.length === 0 ? (
          <Card>
            <EmptyState
              title="No resumes yet"
              description="Open a role and drop in the resumes you received. They are ranked as soon as they are read."
              action={<ButtonLink to={roles.length === 1 ? `/roles/${roles[0].id}` : "/roles"}>{roles.length === 1 ? `Open ${roles[0].title}` : "Open your roles"}</ButtonLink>}
            />
          </Card>
        ) : (
          <>
            <Stats
              items={[
                { label: "To review", value: waiting.length, note: "no decision yet", to: "/candidates?status=new" },
                { label: "Shortlisted", value: shortlisted.length, note: `of ${plural(candidates.length, "candidate")}`, to: "/candidates?status=shortlisted" },
                { label: "Average score", value: average(candidates.map(({ score }) => score)), note: "across all roles" },
                { label: "Roles", value: roles.length, note: `${plural(roles.filter((role) => role.new_count > 0).length, "role")} with people to review`, to: "/roles" },
              ]}
            />
            <Card
              flush
              title="Review next"
              hint="Best matches without a decision"
              aside={
                waiting.length > REVIEW_LIMIT && (
                  <Link to="/candidates?status=new" className="link text-[13px]">
                    See all {waiting.length}
                  </Link>
                )
              }
            >
              {waiting.length > 0 ? (
                <CandidateTable candidates={waiting.slice(0, REVIEW_LIMIT)} actions={actions} showRole />
              ) : (
                <EmptyState title="All caught up" description="Everyone has a decision." />
              )}
            </Card>
            <CandidateCharts candidates={candidates} />
          </>
        )}
      </div>
    </Page>
  );
}

const STEPS = [
  ["Paste a job description", "The skills it asks for become the checklist. Extras count for less than must-haves."],
  ["Add resumes as PDFs", "Each one is read and scored, with the line that shows every skill."],
  ["Decide", "Work down the ranking, compare people side by side and build your shortlist."],
];

function Welcome() {
  return (
    <Page narrow>
      <PageHeader title={`Welcome, ${firstName() || "there"}`} intro="Start with one role. It takes about two minutes to see your first ranking." />
      <Card>
        <ol className="space-y-4">
          {STEPS.map(([title, body], index) => (
            <li key={title} className="flex gap-3">
              <span className="flex items-center justify-center size-6 shrink-0 rounded-full bg-accent-soft text-accent text-[13px] font-semibold">{index + 1}</span>
              <div>
                <p className="font-medium">{title}</p>
                <p className="text-muted">{body}</p>
              </div>
            </li>
          ))}
        </ol>
        <div className="mt-5">{newRole("Create your first role")}</div>
      </Card>
    </Page>
  );
}
