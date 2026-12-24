import React from "react";
import { useNavigate, useParams } from "react-router-dom";
import toast from "react-hot-toast";
import { ChevronLeft, ChevronRight, Printer, Trash2 } from "lucide-react";
import Card from "../components/Card";
import { Columns, Page, PageHeader } from "../components/Page";
import PageStatus from "../components/PageStatus";
import ScoreSummary from "../components/ScoreSummary";
import Button, { ButtonLink } from "../components/ui/Button";
import EmptyState from "../components/ui/EmptyState";
import { useConfirm } from "../components/ui/confirm-context";
import Evidence from "../features/candidates/Evidence";
import Notes from "../features/candidates/Notes";
import ScoreBreakdown from "../features/candidates/ScoreBreakdown";
import SkillGroup from "../features/candidates/SkillGroup";
import { StatusPicker } from "../features/candidates/StatusPicker";
import useStatusChange from "../features/candidates/useStatusChange";
import useLoad from "../hooks/useLoad";
import { SORTS, candidatePath, displayName, formatYears, statusLabel } from "../lib/candidates";
import { formatDate } from "../lib/format";
import { tierFor } from "../lib/score";
import { deleteCandidate, errorMessage, getRoleById, updateCandidate } from "../services/api";

export default function CandidatePage() {
  const { roleId, candidateId } = useParams();
  const { data, failed, setData, retry } = useLoad(getRoleById, roleId);

  if (!data) {
    return (
      <Page>
        <PageHeader title="Candidate" />
        <PageStatus failed={failed} what="this candidate" onRetry={retry} />
      </Page>
    );
  }

  const ranked = [...data.candidates].sort(SORTS.score.compare);
  const index = ranked.findIndex((candidate) => String(candidate.id) === candidateId);
  if (index === -1) {
    return (
      <Page>
        <PageHeader back={{ to: `/role/${roleId}`, label: data.role.title }} title="Candidate" />
        <Card>
          <EmptyState title="This candidate is gone" description="They may have been deleted." />
        </Card>
      </Page>
    );
  }

  const update = (id, changes) =>
    setData((current) => ({
      ...current,
      candidates: current.candidates.map((item) => (item.id === id ? { ...item, ...changes } : item)),
    }));

  return (
    <Page>
      <Report
        key={candidateId}
        role={data.role}
        candidate={ranked[index]}
        rank={index + 1}
        total={ranked.length}
        update={update}
      />
      <Neighbours ranked={ranked} index={index} />
    </Page>
  );
}

/** Steps through the ranking without going back to the list. */
function Neighbours({ ranked, index }) {
  const step = (candidate, label, before, after) =>
    candidate ? (
      <ButtonLink to={candidatePath(candidate)}>
        {before}
        {label}: {displayName(candidate)}
        {after}
      </ButtonLink>
    ) : (
      <span />
    );

  return (
    <nav aria-label="Other candidates" className="flex justify-between mt-6 print:hidden">
      {step(ranked[index - 1], "Previous", <ChevronLeft className="size-4" />)}
      {step(ranked[index + 1], "Next", null, <ChevronRight className="size-4" />)}
    </nav>
  );
}

function Report({ role, candidate, rank, total, update }) {
  const navigate = useNavigate();
  const confirm = useConfirm();
  const name = displayName(candidate);

  const changeStatus = useStatusChange(({ id, status }) => update(id, { status }));

  const saveNotes = async (notes) => {
    try {
      await updateCandidate(candidate.id, { notes });
      update(candidate.id, { notes });
      return true;
    } catch {
      return false;
    }
  };

  const handleDelete = async () => {
    const ok = await confirm({
      title: `Delete ${name}?`,
      description: "The report and your notes are deleted for good.",
      confirmLabel: "Delete candidate",
      destructive: true,
    });
    if (!ok) return;
    try {
      await deleteCandidate(candidate.id);
      toast.success(`${name} deleted`);
      navigate(`/role/${role.id}`);
    } catch (error) {
      toast.error(errorMessage(error));
    }
  };

  const matched = [...(candidate.matched_skills ?? []), ...(candidate.matched_preferred ?? [])];
  const missing = candidate.missing_skills ?? [];
  const missingPreferred = candidate.missing_preferred ?? [];
  const known = new Set([...matched, ...missing, ...missingPreferred]);
  const others = (candidate.all_candidate_skills ?? []).filter((skill) => !known.has(skill));

  const years = formatYears(candidate.years_experience);

  return (
    <>
      <PageHeader
        back={{ to: `/role/${role.id}`, label: role.title }}
        title={name}
        intro={<Contact candidate={candidate} role={role} />}
        actions={
          <>
            <Button onClick={() => window.print()}>
              <Printer className="size-4" />
              Print
            </Button>
            <Button variant="danger" onClick={handleDelete}>
              <Trash2 className="size-4" />
              Delete
            </Button>
          </>
        }
      />

      <Columns
        side={
          <>
            <Card title="Notes" hint="Only you can see these" className="print:hidden">
              <Notes value={candidate.notes ?? ""} onSave={saveNotes} />
            </Card>

            {(years || others.length > 0) && (
              <Card title="Background">
                {years && (
                  <p className="mb-5 print:mb-2">
                    <span className="font-semibold">About {years.toLowerCase()} of experience.</span>
                    {candidate.required_years != null && ` The job asks for ${candidate.required_years}.`}
                  </p>
                )}
                <SkillGroup label="Also knows" skills={others} />
              </Card>
            )}

            <Card title="How the score adds up" hint={`Ranked ${rank} of ${total} for this role`}>
              {candidate.breakdown ? (
                <ScoreBreakdown breakdown={candidate.breakdown} />
              ) : (
                <p className="text-muted">
                  This resume was scored by an earlier version, which did not keep the details. Upload it again to see
                  them.
                </p>
              )}
            </Card>
          </>
        }
      >
        <ScoreSummary score={candidate.score} label={tierFor(candidate.score).label} summary={candidate.ai_summary}>
          <div className="print:hidden">
            <StatusPicker value={candidate.status} onChange={(status) => changeStatus(candidate, status)} />
          </div>
          <p className="hidden print:block">Decision: {statusLabel(candidate.status)}</p>
          {candidate.is_outdated && (
            <p className="mt-4 text-[15px] text-caution">
              The job description has changed since this was scored. Score again from the role page.
            </p>
          )}
        </ScoreSummary>

        <Card title="Evidence" hint="Where the resume shows each skill">
          <Evidence skills={matched} evidence={candidate.evidence} />
        </Card>

        {missing.length + missingPreferred.length > 0 && (
          <Card title="Not found" hint="Asked for, but not on the resume">
            <SkillGroup label="Must have" skills={missing} tone="missing" />
            <SkillGroup label="Nice to have" skills={missingPreferred} tone="missing" />
          </Card>
        )}

        <p className="px-2 text-[14px] text-faint break-all">
          {candidate.filename}, added {formatDate(candidate.created_at)}
        </p>
      </Columns>
    </>
  );
}

function Contact({ candidate, role }) {
  const { email, phone } = candidate;
  return (
    <p className="flex flex-wrap gap-x-5 gap-y-1">
      <span>For {role.title}</span>
      {email && (
        <a href={`mailto:${email}`} className="link break-all">
          {email}
        </a>
      )}
      {phone && (
        <a href={`tel:${phone.replace(/[^\d+]/g, "")}`} className="link">
          {phone}
        </a>
      )}
    </p>
  );
}
