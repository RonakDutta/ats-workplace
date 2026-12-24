import React from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import toast from "react-hot-toast";
import { ChevronLeft, ChevronRight, Printer, Trash2 } from "lucide-react";
import { Page, Section, Sheet, SheetHeader } from "../components/Sheet";
import Score from "../components/Score";
import Button, { ButtonLink } from "../components/ui/Button";
import EmptyState, { LoadError } from "../components/ui/EmptyState";
import { SkeletonRows } from "../components/ui/Skeleton";
import { useConfirm } from "../components/ui/confirm-context";
import Evidence from "../features/candidates/Evidence";
import Notes from "../features/candidates/Notes";
import ScoreBreakdown from "../features/candidates/ScoreBreakdown";
import { StatusPicker } from "../features/candidates/StatusPicker";
import useStatusChange from "../features/candidates/useStatusChange";
import useLoad from "../hooks/useLoad";
import { SORTS, candidatePath, displayName, formatYears, statusLabel } from "../lib/candidates";
import { cn } from "../lib/cn";
import { formatDate, plural } from "../lib/format";
import { deleteCandidate, errorMessage, getRoleById, updateCandidate } from "../services/api";

export default function CandidatePage() {
  const { roleId, candidateId } = useParams();
  const { data, failed, setData, retry } = useLoad(getRoleById, roleId);

  if (!data) {
    return (
      <Page>
        <Sheet>{failed ? <LoadError what="this candidate" onRetry={retry} /> : <SkeletonRows rows={6} />}</Sheet>
      </Page>
    );
  }

  const ranked = [...data.candidates].sort(SORTS.score.compare);
  const index = ranked.findIndex((candidate) => String(candidate.id) === candidateId);
  if (index === -1) {
    return (
      <Page>
        <Sheet>
          <EmptyState title="This candidate is gone" description="They may have been deleted." />
          <Link to={`/role/${roleId}`} className="link">
            Back to {data.role.title}
          </Link>
        </Sheet>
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
      <Neighbours ranked={ranked} index={index} />
      <Report key={candidateId} role={data.role} candidate={ranked[index]} rank={index + 1} total={ranked.length} update={update} />
    </Page>
  );
}

/** Steps through the ranking without going back to the list. */
function Neighbours({ ranked, index }) {
  const step = (candidate, label, before, after) =>
    candidate ? (
      <ButtonLink to={candidatePath(candidate)} size="sm" variant="ghost">
        {before}
        {label}
        {after}
      </ButtonLink>
    ) : (
      <span />
    );

  return (
    <nav aria-label="Other candidates" className="flex justify-between px-3 sm:px-0 mb-3 print:hidden">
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

  return (
    <Sheet as="article">
      <SheetHeader
        back={{ to: `/role/${role.id}`, label: role.title }}
        title={name}
        intro={<Contact candidate={candidate} role={role} />}
        aside={<Score score={candidate.score} large />}
      />

      <div className="flex flex-wrap items-center justify-between gap-3 pb-7 print:hidden">
        <StatusPicker value={candidate.status} onChange={(status) => changeStatus(candidate, status)} />
        <Button onClick={() => window.print()}>
          <Printer className="size-4" />
          Print or save as PDF
        </Button>
      </div>
      <p className="hidden print:block pb-3">Decision: {statusLabel(candidate.status)}</p>

      <Section
        title="Summary"
        hint={candidate.summary_source === "ai" ? "Written by AI from the resume" : undefined}
      >
        <p className="prose-doc text-[1.2rem] leading-[1.55] print:text-[1rem]">{candidate.ai_summary}</p>
        {candidate.is_outdated && (
          <p className="mt-3 text-[15px] text-caution">
            The job description has changed since this was scored. Score again from the role page.
          </p>
        )}
      </Section>

      <Section title="Evidence" hint="Where the resume shows each skill">
        <Evidence skills={matched} evidence={candidate.evidence} />
      </Section>

      <Section title="Gaps" hint="Asked for but not found">
        {missing.length === 0 && missingPreferred.length === 0 ? (
          <p>Nothing the job asks for is missing.</p>
        ) : (
          <dl className="space-y-3">
            <SkillLine label="Must have" skills={missing} />
            <SkillLine label="Nice to have" skills={missingPreferred} />
          </dl>
        )}
      </Section>

      {(candidate.years_experience != null || others.length > 0) && (
        <Section title="Background">
          <dl className="space-y-3">
            {candidate.years_experience != null && (
              <Line label="Experience">
                About {formatYears(candidate.years_experience).toLowerCase()}
                {candidate.required_years != null && `, the job asks for ${candidate.required_years}`}
              </Line>
            )}
            <SkillLine label="Also knows" skills={others} />
          </dl>
        </Section>
      )}

      <Section title="Score" hint={`Ranked ${rank} of ${total} for this role`}>
        {candidate.breakdown ? (
          <ScoreBreakdown breakdown={candidate.breakdown} />
        ) : (
          <p className="text-muted">
            This resume was scored by an earlier version, which did not keep the details. Upload it again to see them.
          </p>
        )}
      </Section>

      <Section title="Notes" hint="Only you can see these" className={cn(!candidate.notes && "print:hidden")}>
        <Notes value={candidate.notes ?? ""} onSave={saveNotes} />
      </Section>

      <div className="flex flex-wrap items-center justify-between gap-3 border-t border-line pt-5 text-[14px] text-faint print:pt-3">
        <p className="break-all">
          {candidate.filename}, added {formatDate(candidate.created_at)}
        </p>
        <Button size="sm" variant="danger" onClick={handleDelete} className="print:hidden">
          <Trash2 className="size-4" />
          Delete candidate
        </Button>
      </div>
    </Sheet>
  );
}

function Contact({ candidate, role }) {
  const { email, phone } = candidate;
  return (
    <>
      <p>For {role.title}</p>
      {(email || phone) && (
        <p className="flex flex-wrap gap-x-5 text-[16px]">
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
      )}
    </>
  );
}

function Line({ label, children }) {
  return (
    <div className="grid gap-x-6 sm:grid-cols-[9rem_minmax(0,1fr)]">
      <dt className="text-faint">{label}</dt>
      <dd>{children}</dd>
    </div>
  );
}

function SkillLine({ label, skills }) {
  if (skills.length === 0) return null;
  return (
    <Line label={label}>
      <span title={plural(skills.length, "skill")}>{skills.join(", ")}</span>
    </Line>
  );
}
