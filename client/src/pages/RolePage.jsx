import React, { useState } from "react";
import { useParams, useSearchParams } from "react-router-dom";
import toast from "react-hot-toast";
import { Download, MoreHorizontal, Upload } from "lucide-react";
import Card, { Section } from "../components/Card";
import FileQueue, { DropArea, DropOverlay } from "../components/FileQueue";
import Notice from "../components/Notice";
import { Columns, EditableTitle, Page, PageHeader } from "../components/Page";
import PageStatus from "../components/PageStatus";
import Button from "../components/ui/Button";
import EmptyState from "../components/ui/EmptyState";
import { SearchInput, Select } from "../components/ui/Field";
import FilterChips from "../components/ui/FilterChips";
import Menu, { MenuItem } from "../components/ui/Menu";
import ProgressBar from "../components/ui/ProgressBar";
import Tabs from "../components/ui/Tabs";
import ViewToggle from "../components/ui/ViewToggle";
import BulkBar from "../features/candidates/BulkBar";
import CandidateBoard from "../features/candidates/CandidateBoard";
import CandidatePanel from "../features/candidates/CandidatePanel";
import CandidateTable from "../features/candidates/CandidateTable";
import useCandidateActions from "../features/candidates/useCandidateActions";
import JobDescription from "../features/role/JobDescription";
import RoleMenuItems from "../features/role/RoleMenuItems";
import SkillDemand from "../features/role/SkillDemand";
import useRoleActions from "../features/role/useRoleActions";
import useLoad from "../hooks/useLoad";
import useOpenItem from "../hooks/useOpenItem";
import usePdfDropzone from "../hooks/usePdfDropzone";
import useSelection from "../hooks/useSelection";
import useStored from "../hooks/useStored";
import { rescoreAll, scoreFiles } from "../lib/analysis";
import { SORTS, STATUSES, askedSkills, countByStatus, filterCandidates } from "../lib/candidates";
import { candidatesToCsv, downloadCsv, slugify } from "../lib/csv";
import { plural } from "../lib/format";
import { getRoleById, updateRole } from "../services/api";

export default function RolePage() {
  const { roleId } = useParams();
  const { data, failed, setData, retry } = useLoad(getRoleById, roleId);

  if (!data) {
    return (
      <Page>
        <PageHeader title="Role" />
        <PageStatus failed={failed} what="this role" onRetry={retry} />
      </Page>
    );
  }
  // The key gives every role its own fresh queue, filters and selection.
  return <Role key={roleId} {...data} setData={setData} />;
}

function Role({ role, candidates, setData }) {
  const { saveName } = useRoleActions();
  const [params, setParams] = useSearchParams();
  const tab = params.get("tab") === "description" ? "description" : "candidates";
  const [queue, setQueue] = useState([]);
  const [problems, setProblems] = useState([]);
  const [progress, setProgress] = useState(null);

  const [view, setView] = useStored("ats_candidate_view", "list");
  const [status, setStatus] = useState("all");
  const [query, setQuery] = useState("");
  const [sort, setSort] = useState("score");
  const { openId, open, close } = useOpenItem("candidate");

  const busy = progress !== null;
  const { getRootProps, getInputProps, isDragActive, open: browse } = usePdfDropzone(setQueue, { disabled: busy });

  const setList = (update) => setData((current) => ({ ...current, candidates: update(current.candidates) }));
  const actions = useCandidateActions(setList);
  const replace = (changed) => setList((list) => list.map((item) => (item.id === changed.id ? changed : item)));

  // The board has a column for each decision, so there it needs no filter.
  const visible = filterCandidates(candidates, { query, status: view === "board" ? "all" : status }).sort(SORTS[sort].compare);
  const selection = useSelection(visible);
  const opened = tab === "candidates" && candidates.find(({ id }) => id === openId);
  const outdated = candidates.filter((candidate) => candidate.is_outdated && candidate.can_rescore);

  const removeFromQueue = (file) => setQueue((files) => files.filter((item) => item !== file));

  const finish = (scored) => {
    setProgress(null);
    if (scored > 0) toast.success(`${plural(scored, "resume")} scored`);
  };

  const handleScore = async () => {
    const outcome = await scoreFiles(role.id, queue, {
      onProgress: setProgress,
      onScored: (candidate, file) => {
        setList((list) => [...list, candidate]);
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

  const handleRename = (title) => {
    setData((current) => ({ ...current, role: { ...current.role, title } }));
    saveName(role, title);
  };

  const handleExport = () => {
    const ranked = [...candidates].sort(SORTS.score.compare);
    downloadCsv(`${slugify(role.title)}-candidates.csv`, candidatesToCsv(ranked));
  };

  return (
    <div {...getRootProps()} className="focus:outline-none">
      <input {...getInputProps()} aria-label="Resumes" />
      <DropOverlay visible={isDragActive} />

      <Page
        panel={opened && <CandidatePanel candidate={opened} list={visible} onOpen={open} onClose={close} actions={actions} />}
      >
        <PageHeader
          title={<EditableTitle value={role.title} label="Rename role" onSave={handleRename} />}
          pageTitle={role.title}
          actions={
            <>
              <Button onClick={handleExport} disabled={candidates.length === 0}>
                <Download className="size-4" />
                Export
              </Button>
              <Button variant={queue.length > 0 ? "secondary" : "primary"} onClick={browse} disabled={busy} className="flex-1 sm:flex-none">
                <Upload className="size-4" />
                Add resumes
              </Button>
              <Menu
                width={190}
                trigger={(props) => (
                  <Button {...props} aria-label="More actions" className="px-2.5 sm:px-2">
                    <MoreHorizontal className="size-5" />
                  </Button>
                )}
              >
                <RoleMenuItems role={role} candidateCount={candidates.length} disabled={busy} />
              </Menu>
            </>
          }
        />

        <Tabs
          value={tab}
          onChange={(next) => setParams(next === "description" ? { tab: next } : {}, { replace: true })}
          options={[
            { value: "candidates", label: "Candidates", count: candidates.length },
            { value: "description", label: "Job description" },
          ]}
        />

        {busy && (
          <Card className="mb-6">
            <ProgressBar {...progress} />
          </Card>
        )}

        {queue.length > 0 && !busy && (
          <Card title="Ready to score" className="mb-6">
            <FileQueue files={queue} problems={problems} onRemove={removeFromQueue} />
            <div className="flex gap-2 mt-4">
              <Button variant="primary" onClick={handleScore}>
                Score {plural(queue.length, "resume")}
              </Button>
              <Button variant="ghost" onClick={() => setQueue([])}>
                Clear
              </Button>
            </div>
          </Card>
        )}

        {outdated.length > 0 && !busy && (
          <Notice
            action={
              <Button size="sm" onClick={handleRescore}>
                Score again
              </Button>
            }
          >
            The job description changed after {plural(outdated.length, "resume was", "resumes were")} scored.
          </Notice>
        )}

        {tab === "description" ? (
          <Columns
            side={
              <Card title="Who has what" hint="Must-have skills across your candidates">
                <SkillDemand candidates={candidates.filter((candidate) => !candidate.is_outdated)} />
              </Card>
            }
          >
            <Section>
              <JobDescription role={role} marks={askedMarks(candidates)} onSave={handleSaveRole} disabled={busy} />
            </Section>
          </Columns>
        ) : candidates.length === 0 ? (
          queue.length === 0 && !busy && <DropArea isDragActive={isDragActive} onBrowse={browse} large />
        ) : (
          <>
            <div className="flex flex-wrap items-center gap-x-4 gap-y-3 mb-4">
              {view === "list" && (
                <FilterChips
                  label="Filter by decision"
                  options={[{ id: "all", label: "Everyone" }, ...STATUSES]}
                  counts={countByStatus(candidates)}
                  value={status}
                  onChange={setStatus}
                />
              )}
              <div className="flex flex-wrap items-center gap-2 w-full @3xl:w-auto @3xl:ml-auto">
                <SearchInput
                  label="Name or skill"
                  value={query}
                  onChange={(event) => setQuery(event.target.value)}
                  className="w-full sm:w-44"
                />
                <Select value={sort} onChange={(event) => setSort(event.target.value)} aria-label="Sort by" className="flex-1 min-w-32 sm:flex-none">
                  {Object.entries(SORTS).map(([id, { label }]) => (
                    <option key={id} value={id}>
                      {label}
                    </option>
                  ))}
                </Select>
                <ViewToggle value={view} onChange={setView} />
              </div>
            </div>

            {view === "board" ? (
              <CandidateBoard candidates={visible} activeId={openId} onOpen={open} actions={actions} />
            ) : visible.length > 0 ? (
              <>
                <CandidateTable
                  candidates={visible}
                  activeId={openId}
                  onOpen={open}
                  actions={actions}
                  selection={selection}
                />
                <BulkBar selected={selection.selected} onClear={selection.clear} actions={actions} compareIn={role.id} />
              </>
            ) : (
              <EmptyState title="No one matches" description="Try another decision or a different search." />
            )}
          </>
        )}
      </Page>
    </div>
  );
}

/** Marks every skill that scoring found in the description. */
function askedMarks(candidates) {
  const words = candidates
    .filter((candidate) => !candidate.is_outdated)
    .map(askedSkills)
    .flatMap(({ found, missing }) => [...found, ...missing]);
  return [{ words: [...new Set(words)], tone: "tone-yellow" }];
}
