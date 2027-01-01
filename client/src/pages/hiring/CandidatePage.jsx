import React, { useEffect } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { ChevronLeft, ChevronRight, MoreHorizontal, Printer, Trash2 } from "lucide-react";
import Initials from "../../components/Initials";
import { Columns, Page, PageHeader, PageStatus } from "../../components/Page";
import Button from "../../components/ui/Button";
import Card from "../../components/ui/Card";
import EmptyState from "../../components/ui/EmptyState";
import Menu, { MenuItem, MenuSeparator } from "../../components/ui/Menu";
import DecisionButtons from "../../features/candidates/DecisionButtons";
import Notes from "../../features/candidates/Notes";
import useCandidateActions from "../../features/candidates/useCandidateActions";
import JobDescription from "../../features/report/JobDescription";
import ReportSummary from "../../features/report/ReportSummary";
import SkillsTable from "../../features/report/SkillsTable";
import useLoad from "../../hooks/useLoad";
import { DECISIONS, SORTS, candidatePath, displayName, formatYears, skillMarks, statusLabel } from "../../lib/candidates";
import { tierFor } from "../../lib/score";
import { getRoleById } from "../../services/api";

/** One candidate: the score, the decision and the proof. */
export default function CandidatePage() {
  const { roleId, candidateId } = useParams();
  const { data, failed, setData, retry } = useLoad(getRoleById, roleId);
  if (!data) return <PageStatus title="Candidate" failed={failed} what="this candidate" onRetry={retry} />;

  const ranked = [...data.candidates].sort(SORTS.score.compare);
  const index = ranked.findIndex(({ id }) => id === candidateId);
  const crumbs = [
    { to: "/roles", label: "Roles" },
    { to: `/roles/${roleId}`, label: data.role.title },
  ];

  if (index === -1) {
    return (
      <Page>
        <PageHeader crumbs={crumbs} title="Candidate" />
        <Card>
          <EmptyState title="This candidate is gone" description="They may have been deleted." />
        </Card>
      </Page>
    );
  }

  return (
    <Report
      key={candidateId}
      crumbs={crumbs}
      role={data.role}
      ranked={ranked}
      index={index}
      setList={(update) => setData((current) => ({ ...current, candidates: update(current.candidates) }))}
    />
  );
}

function Report({ crumbs, role, ranked, index, setList }) {
  const navigate = useNavigate();
  const candidate = ranked[index];
  const actions = useCandidateActions(setList);
  const go = (to) => to && navigate(candidatePath(to));
  const decide = (status) => actions.setStatus([candidate], status);

  useShortcuts((key) => {
    if (key === "j") go(ranked[index + 1]);
    if (key === "k") go(ranked[index - 1]);
    const decision = DECISIONS.find((item) => item.key === key);
    if (decision) decide(decision.id);
  });

  const handleDelete = () => {
    navigate(`/roles/${role.id}`);
    actions.remove([candidate]);
  };

  return (
    <Page>
      <PageHeader
        crumbs={crumbs}
        mark={<Initials name={displayName(candidate)} large />}
        title={displayName(candidate)}
        intro={<Contact candidate={candidate} />}
        actions={
          <>
            <span className="mr-1 text-[13px] text-faint tabular-nums">
              {index + 1} of {ranked.length}
            </span>
            <Button aria-label="Previous candidate" title="Previous (K)" aria-keyshortcuts="k" className="px-2.5" disabled={index === 0} onClick={() => go(ranked[index - 1])}>
              <ChevronLeft className="size-4.5" />
            </Button>
            <Button aria-label="Next candidate" title="Next (J)" aria-keyshortcuts="j" className="px-2.5" disabled={index === ranked.length - 1} onClick={() => go(ranked[index + 1])}>
              <ChevronRight className="size-4.5" />
            </Button>
            <Menu
              width={160}
              trigger={(props) => (
                <Button {...props} aria-label="More actions" className="px-2.5">
                  <MoreHorizontal className="size-4.5" />
                </Button>
              )}
            >
              <MenuItem icon={Printer} onClick={() => setTimeout(() => window.print())}>
                Print
              </MenuItem>
              <MenuSeparator />
              <MenuItem icon={Trash2} danger onClick={handleDelete}>
                Delete
              </MenuItem>
            </Menu>
          </>
        }
      />
      <Columns
        side={
          <>
            <Card title="Notes" hint="Only you can see these" className="print:hidden">
              <Notes value={candidate.notes ?? ""} onSave={(notes) => actions.setNotes(candidate.id, notes)} />
            </Card>
            <JobDescription brief role={role} marks={skillMarks(candidate)} />
          </>
        }
      >
        <ReportSummary report={candidate} label={tierFor(candidate.score).label}>
          <DecisionButtons value={candidate.status} onChange={decide} />
          <p className="hidden print:block">Decision: {statusLabel(candidate.status)}</p>
          {candidate.is_outdated && (
            <p className="tone-warn mt-2 text-[13px] text-tone-ink">The job description changed after this was scored. Score again from the role page.</p>
          )}
        </ReportSummary>
        <SkillsTable report={candidate} />
      </Columns>
    </Page>
  );
}

function Contact({ candidate }) {
  const { email, phone } = candidate;
  const years = formatYears(candidate.years_experience);
  if (!email && !phone && !years) return candidate.filename;
  return (
    <span className="flex flex-wrap items-center gap-x-4 gap-y-0.5">
      {email && (
        <a href={`mailto:${email}`} className="link inline-flex items-center min-h-9 pointer-fine:min-h-0 break-all">
          {email}
        </a>
      )}
      {phone && (
        <a href={`tel:${phone.replace(/[^\d+]/g, "")}`} className="link inline-flex items-center min-h-9 pointer-fine:min-h-0 whitespace-nowrap">
          {phone}
        </a>
      )}
      {years && <span>{years} of experience</span>}
    </span>
  );
}

/** Single keys, unless someone is typing or a menu or dialog is open. */
function useShortcuts(onKey) {
  useEffect(() => {
    const onKeyDown = (event) => {
      if (event.ctrlKey || event.metaKey || event.altKey || event.repeat) return;
      if (event.target.closest("input, textarea, select, [role=menu], [role=dialog], dialog")) return;
      onKey(event.key.toLowerCase());
    };
    document.addEventListener("keydown", onKeyDown);
    return () => document.removeEventListener("keydown", onKeyDown);
  });
}
