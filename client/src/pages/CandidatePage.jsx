import React from "react";
import { useNavigate, useParams } from "react-router-dom";
import { ChevronLeft, ChevronRight, Printer, Trash2 } from "lucide-react";
import Card from "../components/Card";
import { Columns, Page, PageHeader } from "../components/Page";
import PageStatus from "../components/PageStatus";
import Button, { ButtonLink } from "../components/ui/Button";
import EmptyState from "../components/ui/EmptyState";
import CandidateReport, { Contact } from "../features/candidates/CandidateReport";
import Notes from "../features/candidates/Notes";
import useCandidateActions from "../features/candidates/useCandidateActions";
import JobDescription from "../features/role/JobDescription";
import useLoad from "../hooks/useLoad";
import { SORTS, candidatePath, displayName, skillMarks } from "../lib/candidates";
import { getRoleById } from "../services/api";

/** The full report, with the job description beside it. */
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
  const index = ranked.findIndex(({ id }) => id === candidateId);
  if (index === -1) {
    return (
      <Page>
        <PageHeader back={{ to: `/role/${roleId}`, label: data.role.title }} title="Candidate" />
        <EmptyState title="This candidate is gone" description="They may have been deleted." />
      </Page>
    );
  }

  return (
    <Page>
      <Report
        key={candidateId}
        role={data.role}
        candidate={ranked[index]}
        setList={(update) => setData((current) => ({ ...current, candidates: update(current.candidates) }))}
      />
      <Neighbours ranked={ranked} index={index} />
    </Page>
  );
}

function Report({ role, candidate, setList }) {
  const navigate = useNavigate();
  const actions = useCandidateActions(setList);

  const handleDelete = () => {
    navigate(`/role/${role.id}`);
    actions.remove([candidate]);
  };

  return (
    <>
      <PageHeader
        back={{ to: `/role/${role.id}`, label: role.title }}
        title={displayName(candidate)}
        intro={<Contact candidate={candidate} />}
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
              <Notes value={candidate.notes ?? ""} onSave={(notes) => actions.setNotes(candidate.id, notes)} />
            </Card>
            <Card className="print:hidden">
              <JobDescription role={role} marks={skillMarks(candidate)} />
            </Card>
          </>
        }
      >
        <CandidateReport candidate={candidate} onStatus={(status) => actions.setStatus([candidate], status)} />
      </Columns>
    </>
  );
}

/** Steps through the ranking without going back to the list. */
function Neighbours({ ranked, index }) {
  const previous = ranked[index - 1];
  const next = ranked[index + 1];
  return (
    <nav aria-label="Other candidates" className="flex flex-wrap gap-2 mt-10 print:hidden">
      {previous && (
        <ButtonLink to={candidatePath(previous)} className="min-w-0 max-w-full">
          <ChevronLeft className="size-4 shrink-0" />
          <span className="truncate">{displayName(previous)}</span>
        </ButtonLink>
      )}
      {next && (
        <ButtonLink to={candidatePath(next)} className="ml-auto min-w-0 max-w-full">
          <span className="truncate">{displayName(next)}</span>
          <ChevronRight className="size-4 shrink-0" />
        </ButtonLink>
      )}
    </nav>
  );
}
