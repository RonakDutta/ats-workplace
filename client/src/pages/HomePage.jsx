import React, { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { MoreHorizontal, Plus } from "lucide-react";
import Card, { Section } from "../components/Card";
import { Page, PageHeader } from "../components/Page";
import PageStatus from "../components/PageStatus";
import Score from "../components/Score";
import { ButtonLink, IconButton } from "../components/ui/Button";
import EmptyState from "../components/ui/EmptyState";
import { SearchInput, Select } from "../components/ui/Field";
import Menu from "../components/ui/Menu";
import { ClickableRow, Table, Td, Th } from "../components/ui/Table";
import CandidatePanel from "../features/candidates/CandidatePanel";
import CandidateTable from "../features/candidates/CandidateTable";
import useCandidateActions from "../features/candidates/useCandidateActions";
import PipelineBar from "../features/role/PipelineBar";
import RoleMenuItems from "../features/role/RoleMenuItems";
import useLoad from "../hooks/useLoad";
import useOpenItem from "../hooks/useOpenItem";
import { SORTS, displayName } from "../lib/candidates";
import { formatDate, plural } from "../lib/format";
import { firstName } from "../lib/session";
import { getAllCandidates, getAllRoles } from "../services/api";

const REVIEW_LIMIT = 5;
// With only a few roles, a filter is in the way.
const FILTER_FROM = 5;

const loadHome = async () => {
  const [roles, candidates] = await Promise.all([getAllRoles(), getAllCandidates()]);
  return { roles, candidates };
};

/** Home for a recruiter: every role at a glance, and who to look at next. */
export default function HomePage() {
  const { data, failed, setData, retry } = useLoad(loadHome);

  if (!data) {
    return (
      <Page>
        <PageHeader title={`Hi ${firstName() || "there"}`} pageTitle="Home" />
        <PageStatus failed={failed} what="your roles" onRetry={retry} />
      </Page>
    );
  }
  if (data.roles.length === 0) return <Welcome />;
  return <Overview {...data} setData={setData} />;
}

function Overview({ roles, candidates, setData }) {
  const { openId, open, close } = useOpenItem("candidate");
  const actions = useCandidateActions((update) =>
    setData((current) => {
      const next = update(current.candidates);
      return { candidates: next, roles: recount(current.roles, next) };
    }),
  );

  const waiting = candidates.filter(({ status }) => status === "new").sort(SORTS.score.compare);
  const shortlisted = candidates.filter(({ status }) => status === "shortlisted");
  const review = waiting.slice(0, REVIEW_LIMIT);
  const opened = candidates.find(({ id }) => id === openId);

  return (
    <Page panel={opened && <CandidatePanel candidate={opened} list={waiting} onOpen={open} onClose={close} actions={actions} />}>
      <PageHeader
        title={`Hi ${firstName() || "there"}`}
        pageTitle="Home"
        intro={
          candidates.length === 0 ? (
            "Your roles are ready for resumes."
          ) : (
            <div className="flex flex-wrap gap-x-5 gap-y-1.5 mt-1">
              <Figure to="/candidates?status=new" tone="tone-blue" count={waiting.length}>
                to review
              </Figure>
              <Figure to="/candidates?status=shortlisted" tone="tone-green" count={shortlisted.length}>
                shortlisted
              </Figure>
              <Figure to="/candidates" tone="tone-grey" count={candidates.length}>
                {candidates.length === 1 ? "resume" : "resumes"} in all
              </Figure>
            </div>
          )
        }
        actions={
          <ButtonLink to="/new" variant="primary" className="lg:group-data-[sidebar=open]/app:hidden">
            <Plus className="size-4" />
            New role
          </ButtonLink>
        }
      />

      <div className="space-y-12">
        <RoleTable roles={roles} candidates={candidates} />
        {review.length > 0 && (
          <Section
            title="Review next"
            hint="Best matches first, across all roles"
            aside={
              waiting.length > review.length && (
                <Link to="/candidates?status=new" className="link">
                  See all {waiting.length}
                </Link>
              )
            }
          >
            <CandidateTable candidates={review} activeId={openId} onOpen={open} actions={actions} showRole />
          </Section>
        )}
      </div>
    </Page>
  );
}

function Figure({ to, tone, count, children }) {
  return (
    <Link to={to} className={`${tone} group inline-flex items-center gap-2 min-h-8 pointer-fine:min-h-0`}>
      <span className="swipe px-1.5 font-display text-[17px] font-bold tabular-nums">{count}</span>
      <span className="group-hover:underline underline-offset-3">{children}</span>
    </Link>
  );
}

/** Keeps the bars in step with decisions made on this page. */
function recount(roles, candidates) {
  return roles.map((role) => {
    const mine = candidates.filter(({ role_id }) => role_id === role.id);
    const count = (status) => mine.filter((candidate) => candidate.status === status).length;
    return {
      ...role,
      candidate_count: mine.length,
      new_count: count("new"),
      shortlisted_count: count("shortlisted"),
      maybe_count: count("maybe"),
      rejected_count: count("rejected"),
    };
  });
}

const ROLE_SORTS = {
  newest: { label: "Newest", compare: (a, b) => new Date(b.created_at) - new Date(a.created_at) },
  review: { label: "Most to review", compare: (a, b) => b.new_count - a.new_count },
  name: { label: "Name", compare: (a, b) => a.title.localeCompare(b.title) },
};

function RoleTable({ roles, candidates }) {
  const navigate = useNavigate();
  const [query, setQuery] = useState("");
  const [sort, setSort] = useState("newest");

  const term = query.trim().toLowerCase();
  const visible = roles.filter(({ title }) => title.toLowerCase().includes(term)).sort(ROLE_SORTS[sort].compare);
  const best = (role) => candidates.filter(({ role_id }) => role_id === role.id).sort(SORTS.score.compare)[0];

  return (
    <Section
      title="Roles"
      aside={
        roles.length >= FILTER_FROM && (
          <div className="flex flex-wrap gap-2 w-full sm:w-auto">
            <SearchInput
              label="Find a role"
              value={query}
              onChange={(event) => setQuery(event.target.value)}
              className="flex-1 min-w-36 sm:flex-none sm:w-44"
            />
            <Select value={sort} onChange={(event) => setSort(event.target.value)} aria-label="Sort roles by" className="shrink-0">
              {Object.entries(ROLE_SORTS).map(([id, { label }]) => (
                <option key={id} value={id}>
                  {label}
                </option>
              ))}
            </Select>
          </div>
        )
      }
    >
      {visible.length === 0 ? (
        <EmptyState title="No role is called that" description="Try a shorter word." />
      ) : (
        <Table>
          <thead>
            <tr>
              <Th>Role</Th>
              <Th className="hidden @lg:table-cell w-56">Progress</Th>
              <Th className="hidden @3xl:table-cell w-64">Best match</Th>
              <Th className="hidden @4xl:table-cell w-28">Average</Th>
              <Th className="w-9 pr-0">
                <span className="sr-only">Actions</span>
              </Th>
            </tr>
          </thead>
          <tbody>
            {visible.map((role) => {
              const top = best(role);
              return (
                <ClickableRow key={role.id} onOpen={() => navigate(`/role/${role.id}`)}>
                  <Td className="max-w-0">
                    <Link to={`/role/${role.id}`} className="block truncate text-[16px] font-semibold group-hover:text-accent">
                      {role.title}
                    </Link>
                    <p className="text-[14px] text-faint truncate">
                      {plural(role.candidate_count, "resume")}
                      <span className="@max-lg:hidden">, added {formatDate(role.created_at)}</span>
                    </p>
                    <div className="@lg:hidden mt-2">
                      <PipelineBar role={role} />
                    </div>
                  </Td>
                  <Td className="hidden @lg:table-cell">
                    <PipelineBar role={role} />
                  </Td>
                  <Td className="hidden @3xl:table-cell">
                    {top && (
                      <span className="flex items-center gap-2.5">
                        <Score value={top.score} />
                        <span className="truncate max-w-44">{displayName(top)}</span>
                      </span>
                    )}
                  </Td>
                  <Td className="hidden @4xl:table-cell text-muted tabular-nums">{role.average_score}</Td>
                  <Td className="pr-0">
                    <Menu
                      width={190}
                      trigger={(props) => <IconButton {...props} icon={MoreHorizontal} label={`Actions for ${role.title}`} />}
                    >
                      <RoleMenuItems role={role} candidateCount={role.candidate_count} />
                    </Menu>
                  </Td>
                </ClickableRow>
              );
            })}
          </tbody>
        </Table>
      )}
    </Section>
  );
}

const STEPS = [
  ["tone-blue", "Paste a job description", "The skills it asks for become the checklist. Extras count for less than must-haves."],
  ["tone-yellow", "Add resumes as PDFs", "Each one is read, scored and matched to the lines that show each skill."],
  ["tone-green", "Decide", "Go through people one by one, compare them side by side and build your shortlist."],
];

function Welcome() {
  return (
    <Page>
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
      <ol className="grid gap-4 @3xl:grid-cols-3">
        {STEPS.map(([tone, title, body], index) => (
          <li key={title} className={tone}>
            <Card className="h-full">
              <span className="swipe inline-flex items-center justify-center w-10 h-8 font-display text-[18px] font-bold">
                {index + 1}
              </span>
              <h2 className="mt-4 font-display text-[19px] font-bold tracking-tight">{title}</h2>
              <p className="mt-1 text-muted">{body}</p>
            </Card>
          </li>
        ))}
      </ol>
    </Page>
  );
}
