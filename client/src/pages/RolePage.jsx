import React, { useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import toast from "react-hot-toast";
import { Download, MoreHorizontal, Trash2, Upload } from "lucide-react";
import { Page, Sheet, SheetHeader } from "../components/Sheet";
import FileQueue, { DropOverlay } from "../components/FileQueue";
import Button, { ButtonLink } from "../components/ui/Button";
import EmptyState, { LoadError } from "../components/ui/EmptyState";
import { SearchInput, Select } from "../components/ui/Field";
import Menu, { MenuItem } from "../components/ui/Menu";
import ProgressBar from "../components/ui/ProgressBar";
import { SkeletonRows } from "../components/ui/Skeleton";
import { useConfirm } from "../components/ui/confirm-context";
import CandidateTable from "../features/candidates/CandidateTable";
import useStatusChange from "../features/candidates/useStatusChange";
import JobDescription from "../features/role/JobDescription";
import useLoad from "../hooks/useLoad";
import usePdfDropzone from "../hooks/usePdfDropzone";
import { rescoreAll, scoreFiles } from "../lib/analysis";
import { SORTS, STATUSES, countByStatus, filterCandidates } from "../lib/candidates";
import { candidatesToCsv, downloadCsv, slugify } from "../lib/csv";
import { plural } from "../lib/format";
import { cn } from "../lib/cn";
import { deleteRole, errorMessage, getRoleById, updateRole } from "../services/api";

const MAX_COMPARED = 3;

export default function RolePage() {
  const { roleId } = useParams();
  const { data, failed, setData, retry } = useLoad(getRoleById, roleId);

  if (!data) {
    return (
      <Page>
        <Sheet>{failed ? <LoadError what="this role" onRetry={retry} /> : <SkeletonRows rows={6} />}</Sheet>
      </Page>
    );
  }
  // The key gives every role its own fresh queue, filters and selection.
  return <Role key={roleId} {...data} setData={setData} />;
}

function Role({ role, candidates, setData }) {
  const navigate = useNavigate();
  const confirm = useConfirm();
  const [queue, setQueue] = useState([]);
  const [problems, setProblems] = useState([]);
  const [progress, setProgress] = useState(null);

  const busy = progress !== null;
  const outdated = candidates.filter((candidate) => candidate.is_outdated && candidate.can_rescore);
  const skills = [
    ...new Set(
      candidates
        .filter((candidate) => !candidate.is_outdated)
        .flatMap((candidate) => [...(candidate.matched_skills ?? []), ...(candidate.missing_skills ?? [])]),
    ),
  ];

  const { getRootProps, getInputProps, isDragActive, open } = usePdfDropzone(setQueue, { disabled: busy });

  const replace = (changed) =>
    setData((current) => ({
      ...current,
      candidates: current.candidates.map((item) => (item.id === changed.id ? changed : item)),
    }));
  const changeStatus = useStatusChange(replace);

  const removeFromQueue = (file) => setQueue((files) => files.filter((item) => item !== file));

  const finish = (scored) => {
    setProgress(null);
    if (scored > 0) toast.success(`${plural(scored, "resume")} scored`);
  };

  const handleScore = async () => {
    const outcome = await scoreFiles(role.id, queue, {
      onProgress: setProgress,
      onScored: (candidate, file) => {
        setData((current) => ({ ...current, candidates: [...current.candidates, candidate] }));
        removeFromQueue(file);
      },
    });
    // Files that failed stay in the queue, each with its reason.
    setProblems(outcome.failed);
    finish(outcome.scored);
  };

  const handleRescore = async () => {
    const { scored, failed } = await rescoreAll(outdated, { onProgress: setProgress, onScored: replace });
    finish(scored);
    if (failed.length > 0) {
      toast.error(`${plural(failed.length, "resume")} could not be scored. ${failed[0].reason}`);
    }
  };

  const handleSaveRole = async (changes) => {
    await updateRole(role.id, changes);
    // The server decides which scores the edit made out of date.
    const updated = await getRoleById(role.id);
    setData(() => updated);
  };

  const handleDelete = async () => {
    const ok = await confirm({
      title: `Delete ${role.title}?`,
      description: `This also deletes ${plural(candidates.length, "candidate")} and your notes. It cannot be undone.`,
      confirmLabel: "Delete role",
      destructive: true,
    });
    if (!ok) return;
    try {
      await deleteRole(role.id);
      toast.success("Role deleted");
      navigate("/");
    } catch (error) {
      toast.error(errorMessage(error));
    }
  };

  const handleExport = () => {
    const ranked = [...candidates].sort(SORTS.score.compare);
    downloadCsv(`${slugify(role.title)}-candidates.csv`, candidatesToCsv(ranked));
  };

  return (
    <div {...getRootProps()} className="focus:outline-none">
      <input {...getInputProps()} />
      <DropOverlay visible={isDragActive} />

      <Page className="grid gap-5 items-start lg:grid-cols-[minmax(0,3fr)_minmax(0,2fr)]">
        <Sheet className="lg:px-10">
          <SheetHeader
            back={{ to: "/", label: "Home" }}
            title={role.title}
            className="pb-6 sm:pb-8"
            actions={
              <>
                <Button variant={queue.length > 0 ? "secondary" : "primary"} onClick={open} disabled={busy}>
                  <Upload className="size-4" />
                  Add resumes
                </Button>
                <Menu
                  width={200}
                  trigger={(props) => (
                    <Button {...props} aria-label="More actions" className="px-2.5">
                      <MoreHorizontal className="size-5" />
                    </Button>
                  )}
                >
                  <MenuItem icon={Download} onClick={handleExport} disabled={candidates.length === 0}>
                    Export as CSV
                  </MenuItem>
                  <MenuItem icon={Trash2} danger onClick={handleDelete} disabled={busy}>
                    Delete role
                  </MenuItem>
                </Menu>
              </>
            }
          />

          {busy && (
            <Notice>
              <ProgressBar {...progress} />
            </Notice>
          )}

          {queue.length > 0 && !busy && (
            <Notice>
              <FileQueue files={queue} problems={problems} onRemove={removeFromQueue} />
              <div className="flex gap-2 mt-4">
                <Button variant="primary" onClick={handleScore}>
                  Score {plural(queue.length, "resume")}
                </Button>
                <Button variant="ghost" onClick={() => setQueue([])}>
                  Clear
                </Button>
              </div>
            </Notice>
          )}

          {outdated.length > 0 && !busy && (
            <Notice>
              <div className="flex flex-wrap items-center justify-between gap-4">
                <p className="max-w-[44ch]">
                  The job description changed after {plural(outdated.length, "resume was", "resumes were")} scored.
                </p>
                <Button onClick={handleRescore}>Score again</Button>
              </div>
            </Notice>
          )}

          {candidates.length > 0 ? (
            <Ranking roleId={role.id} candidates={candidates} onStatusChange={changeStatus} />
          ) : (
            queue.length === 0 &&
            !busy && (
              <div className="border-t border-line">
                <EmptyState
                  title="No resumes yet"
                  description="Drop PDFs anywhere on this page, or choose them with Add resumes."
                />
              </div>
            )
          )}
        </Sheet>

        <Sheet as="aside" className="lg:px-10">
          <JobDescription role={role} skills={skills} onSave={handleSaveRole} disabled={busy} />
        </Sheet>
      </Page>
    </div>
  );
}

function Notice({ children }) {
  return <div className="mb-8 border-l-2 border-accent pl-5 py-1">{children}</div>;
}

function Ranking({ roleId, candidates, onStatusChange }) {
  const [status, setStatus] = useState("all");
  const [query, setQuery] = useState("");
  const [sort, setSort] = useState("score");
  const [selected, setSelected] = useState([]);

  const counts = countByStatus(candidates);
  const visible = filterCandidates(candidates, { query, status }).sort(SORTS[sort].compare);

  const toggle = (id) => {
    if (selected.includes(id)) setSelected(selected.filter((item) => item !== id));
    else if (selected.length < MAX_COMPARED) setSelected([...selected, id]);
    else toast(`Compare up to ${MAX_COMPARED} people at a time.`);
  };

  return (
    <>
      <div role="group" aria-label="Filter by decision" className="flex flex-wrap gap-x-5 gap-y-1 mb-5">
        {[{ id: "all", label: "Everyone" }, ...STATUSES].map(({ id, label }) => (
          <button
            key={id}
            type="button"
            aria-pressed={status === id}
            onClick={() => setStatus(id)}
            className={cn(
              "py-1 border-b-2 text-[15px]",
              status === id ? "border-accent font-medium" : "border-transparent text-muted hover:text-ink",
            )}
          >
            {label} <span className="text-faint tabular-nums">{counts[id]}</span>
          </button>
        ))}
      </div>

      <div className="flex flex-col sm:flex-row gap-2 mb-6">
        <SearchInput
          label="Search by name or skill"
          value={query}
          onChange={(event) => setQuery(event.target.value)}
          className="flex-1"
        />
        <Select value={sort} onChange={(event) => setSort(event.target.value)} aria-label="Sort by" className="sm:w-40">
          {Object.entries(SORTS).map(([id, { label }]) => (
            <option key={id} value={id}>
              {label}
            </option>
          ))}
        </Select>
      </div>

      {visible.length > 0 ? (
        <CandidateTable
          candidates={visible}
          onStatusChange={onStatusChange}
          selected={selected}
          onSelect={toggle}
        />
      ) : (
        <EmptyState title="No one matches" description="Try another decision or a different search." />
      )}

      {selected.length > 0 && (
        <div className="sticky bottom-4 z-20 mt-6 flex items-center justify-between gap-4 rounded-[4px] bg-sheet shadow-float pl-4 pr-2 py-2">
          <p className="text-[15px]">
            {selected.length === 1 ? "Pick one or two more to compare" : `${selected.length} selected`}
          </p>
          <div className="flex gap-1">
            <Button size="sm" variant="ghost" onClick={() => setSelected([])}>
              Clear
            </Button>
            {selected.length > 1 && (
              <ButtonLink
                to={`/role/${roleId}/compare?ids=${selected.join(",")}`}
                size="sm" variant="primary"
              >
                Compare
              </ButtonLink>
            )}
          </div>
        </div>
      )}
    </>
  );
}
