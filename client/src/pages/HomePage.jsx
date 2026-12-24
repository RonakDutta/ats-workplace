import React from "react";
import { Link } from "react-router-dom";
import { Page, Section, Sheet, SheetHeader } from "../components/Sheet";
import Score from "../components/Score";
import { ButtonLink } from "../components/ui/Button";
import { LoadError } from "../components/ui/EmptyState";
import { SkeletonRows } from "../components/ui/Skeleton";
import useLoad from "../hooks/useLoad";
import { candidatePath, displayName } from "../lib/candidates";
import { formatDate, plural } from "../lib/format";
import { firstName } from "../lib/session";
import { getAllCandidates, getAllRoles } from "../services/api";

const REVIEW_LIMIT = 5;

const loadHome = async () => {
  const [roles, candidates] = await Promise.all([getAllRoles(), getAllCandidates()]);
  return { roles, candidates };
};

export default function HomePage() {
  const { data, failed, retry } = useLoad(loadHome);

  return (
    <Page>
      <Sheet>
        {failed ? (
          <LoadError what="your roles" onRetry={retry} />
        ) : !data ? (
          <>
            <SheetHeader title={`Hello, ${firstName() || "there"}`} pageTitle="Home" />
            <SkeletonRows />
          </>
        ) : data.roles.length === 0 ? (
          <Welcome />
        ) : (
          <Briefing {...data} />
        )}
      </Sheet>
    </Page>
  );
}

function Briefing({ roles, candidates }) {
  const waiting = candidates.filter((candidate) => candidate.status === "new");
  const shortlisted = candidates.filter((candidate) => candidate.status === "shortlisted");

  const headline =
    candidates.length === 0
      ? "Your roles are ready for resumes"
      : waiting.length === 0
        ? "Everyone has been reviewed"
        : `${plural(waiting.length, "candidate")} ${waiting.length === 1 ? "needs" : "need"} your review`;

  return (
    <>
      <SheetHeader
        title={headline}
        pageTitle="Home"
        intro={
          candidates.length > 0 &&
          `You have scored ${plural(candidates.length, "resume")} across ${plural(roles.length, "role")} and shortlisted ${shortlisted.length || "no one yet"}.`
        }
      />

      {waiting.length > 0 && (
        <Section title="Review next" hint="Best matches first">
          <ul className="-mt-4 divide-y divide-line">
            {waiting.slice(0, REVIEW_LIMIT).map((candidate) => (
              <ReviewItem key={candidate.id} candidate={candidate} />
            ))}
          </ul>
          {waiting.length > REVIEW_LIMIT && (
            <Link to="/candidates?status=new" className="link inline-block mt-3">
              See all {waiting.length} to review
            </Link>
          )}
        </Section>
      )}

      <Section title="Open roles" hint={plural(roles.length, "role")}>
        <ul className="-mt-4 divide-y divide-line">
          {roles.map((role) => (
            <RoleItem key={role.id} role={role} />
          ))}
        </ul>
      </Section>
    </>
  );
}

function ReviewItem({ candidate }) {
  return (
    <li className="relative flex items-start gap-5 py-4 hover:bg-hover">
      <div className="flex-1 min-w-0">
        <Link
          to={candidatePath(candidate)}
          className="text-[18px] font-semibold after:absolute after:inset-0 hover:text-accent"
        >
          {displayName(candidate)}
        </Link>
        <p className="text-[15px] text-faint">{candidate.role_title}</p>
        <p className="mt-1.5 font-serif text-muted line-clamp-2">{candidate.ai_summary}</p>
      </div>
      <div className="w-28 shrink-0">
        <Score score={candidate.score} />
      </div>
    </li>
  );
}

function RoleItem({ role }) {
  const facts = [
    role.new_count > 0 && `${role.new_count} to review`,
    role.shortlisted_count > 0 && `${role.shortlisted_count} shortlisted`,
    role.average_score != null && `average score ${role.average_score}`,
  ].filter(Boolean);

  return (
    <li className="relative flex flex-wrap items-baseline justify-between gap-x-6 gap-y-0.5 py-4 hover:bg-hover">
      <div className="min-w-0">
        <Link
          to={`/role/${role.id}`}
          className="text-[18px] font-semibold break-words after:absolute after:inset-0 hover:text-accent"
        >
          {role.title}
        </Link>
        <p className="text-[15px] text-faint">{facts.join(", ") || `Added ${formatDate(role.created_at)}`}</p>
      </div>
      <p className="w-28 shrink-0 text-[15px] text-muted">
        {role.candidate_count > 0 ? plural(role.candidate_count, "resume") : "No resumes yet"}
      </p>
    </li>
  );
}

const STEPS = [
  ["Paste a job description", "The skills it asks for become the checklist. Extras count for less than must-haves."],
  ["Add resumes as PDFs", "Each one is read, scored and matched to the lines that prove each skill."],
  ["Decide", "Read the one-page report, compare people side by side and build your shortlist."],
];

function Welcome() {
  return (
    <>
      <SheetHeader
        title={`Welcome, ${firstName() || "there"}`}
        pageTitle="Home"
        intro="Start with one role. It takes about two minutes to see your first ranking."
        actions={
          <ButtonLink to="/new" variant="primary">
            Create your first role
          </ButtonLink>
        }
      />
      <Section title="How it works">
        <ol className="space-y-6">
          {STEPS.map(([title, body], index) => (
            <li key={title} className="flex gap-5">
              <span className="font-serif text-[22px] leading-none text-faint tabular-nums w-5">{index + 1}</span>
              <div>
                <p className="font-semibold leading-tight">{title}</p>
                <p className="mt-1 text-muted max-w-[56ch]">{body}</p>
              </div>
            </li>
          ))}
        </ol>
      </Section>
    </>
  );
}
