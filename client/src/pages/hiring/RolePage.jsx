import React, { useState } from "react";
import { useParams, useSearchParams } from "react-router-dom";
import toast from "react-hot-toast";
import { Download, MoreHorizontal, Upload } from "lucide-react";
import FileQueue, { DropArea, DropOverlay } from "../../components/FileQueue";
import Initials from "../../components/Initials";
import Notice from "../../components/Notice";
import { Page, PageHeader, PageStatus } from "../../components/Page";
import { ScoringProgress } from "../../components/Progress";
import Button from "../../components/ui/Button";
import Card from "../../components/ui/Card";
import EmptyState from "../../components/ui/EmptyState";
import Menu, { MenuItem, MenuSeparator } from "../../components/ui/Menu";
import Tabs from "../../components/ui/Tabs";
import BulkBar from "../../features/candidates/BulkBar";
import RoleInsights from "../../features/candidates/RoleInsights";
import CandidateFilters from "../../features/candidates/CandidateFilters";
import CandidateTable from "../../features/candidates/CandidateTable";
import useCandidateActions from "../../features/candidates/useCandidateActions";
import JobDescription from "../../features/report/JobDescription";
import RoleMenuItems from "../../features/role/RoleMenuItems";
import useLoad from "../../hooks/useLoad";
import usePdfDropzone from "../../hooks/usePdfDropzone";
import useSelection from "../../hooks/useSelection";
import { rescoreAll, scoreFiles } from "../../lib/analysis";
import { SORTS, askedSkills, filterCandidates } from "../../lib/candidates";
import { candidatesToCsv, downloadCsv, slugify } from "../../lib/csv";
import { plural } from "../../lib/format";
import { getRoleById, updateRole } from "../../services/api";

const TABS = ["candidates", "insights", "description"];

export default function RolePage() {
  const { roleId } = useParams();
  const { data, failed, setData, retry } = useLoad(getRoleById, roleId);
  if (!data) return <PageStatus title="Role" failed={failed} what="this role" onRetry={retry} />;
  // The key gives every role its own fresh queue, filters and selection.
  return <Role key={roleId} {...data} setData={setData} />;
}

function Role({ role, candidates, setData }) {
  const [params, setParams] = useSearchParams();
  const tab = TABS.find((name) => name === params.get("tab")) ?? "candidates";
  const [queue, setQueue] = useState([]);
  const [problems, setProblems] = useState([]);
  const [progress, setProgress] = useState(null);

  const busy = progress !== null;
  const { getRootProps, getInputProps, isDragActive, open: browse } = usePdfDropzone(setQueue, { disabled: busy });

  const setList = (update) => setData((current) => ({ ...current, candidates: update(current.candidates) }));
  const replace = (changed) => setList((list) => list.map((item) => (item.id === changed.id ? changed : item)));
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
    if (failed.length > 0) toast.error(`${plural(failed.length, "resume")} could not be scored. ${failed[0].reason}`);
  };

  const handleSaveRole = async (changes) => {
    await updateRole(role.id, changes);
    // The server decides which scores the edit made out of date.
    const updated = await getRoleById(role.id);
    setData(() => updated);
  };

  const handleExport = () =>
    downloadCsv(`${slugify(role.title)}-candidates.csv`, candidatesToCsv([...candidates].sort(SORTS.score.compare)));

  const noCandidates = (
    <Card>
      <EmptyState title="Nothing to chart yet" description="Add resumes and the numbers show up here." />
    </Card>
  );

  return (
    <div {...getRootProps()} className="focus:outline-none">
      <input {...getInputProps()} aria-label="Resumes" />
      <DropOverlay visible={isDragActive} />

      <Page>
        <PageHeader
          crumbs={[{ to: "/roles", label: "Roles" }]}
          mark={<Initials name={role.title} large />}
          title={role.title}
          actions={
            <>
              <Button variant={queue.length > 0 ? "secondary" : "primary"} onClick={browse} disabled={busy}>
                <Upload className="size-4" />
                Add resumes
              </Button>
              <Menu
                width={190}
                trigger={(props) => (
                  <Button {...props} aria-label="More actions" className="px-2.5">
                    <MoreHorizontal className="size-4.5" />
                  </Button>
                )}
              >
                <MenuItem icon={Download} onClick={handleExport} disabled={candidates.length === 0}>
                  Export as CSV
                </MenuItem>
                <MenuSeparator />
                <RoleMenuItems role={role} candidateCount={candidates.length} disabled={busy} />
              </Menu>
            </>
          }
        />

        <Tabs
          value={tab}
          onChange={(next) => setParams(next === "candidates" ? {} : { tab: next }, { replace: true })}
          options={[
            { value: "candidates", label: "Candidates", count: candidates.length },
            { value: "insights", label: "Insights" },
            { value: "description", label: "Job description" },
          ]}
        />

        {busy && (
          <div className="mb-4">
            <ScoringProgress {...progress} />
          </div>
        )}

        {queue.length > 0 && !busy && (
          <Card title={`${plural(queue.length, "resume")} ready to score`} className="mb-4">
            <FileQueue files={queue} problems={problems} onRemove={removeFromQueue} />
            <div className="flex gap-2 mt-3">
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

        {tab === "description" && <JobDescription role={role} marks={askedMarks(candidates)} onSave={handleSaveRole} disabled={busy} />}
        {tab === "insights" && (candidates.length > 0 ? <RoleInsights candidates={candidates} /> : noCandidates)}
        {tab === "candidates" &&
          (candidates.length > 0 ? (
            <CandidateList roleId={role.id} candidates={candidates} setList={setList} />
          ) : (
            queue.length === 0 && !busy && <DropArea isDragActive={isDragActive} onBrowse={browse} large />
          ))}
      </Page>
    </div>
  );
}

function CandidateList({ roleId, candidates, setList }) {
  const [status, setStatus] = useState("all");
  const [query, setQuery] = useState("");
  const [sort, setSort] = useState("score");
  const actions = useCandidateActions(setList);
  const visible = filterCandidates(candidates, { query, status }).sort(SORTS[sort].compare);
  const selection = useSelection(visible);

  return (
    <>
      <CandidateFilters
        candidates={candidates}
        status={status}
        onStatus={setStatus}
        query={query}
        onQuery={setQuery}
        sort={sort}
        onSort={setSort}
        searchLabel="Name or skill"
      />
      <Card flush>
        {visible.length > 0 ? (
          <CandidateTable candidates={visible} actions={actions} selection={selection} />
        ) : (
          <EmptyState title="No one matches" description="Try another decision or a different search." />
        )}
      </Card>
      <BulkBar selected={selection.selected} onClear={selection.clear} actions={actions} compareIn={roleId} />
    </>
  );
}

/** Marks every skill that scoring found in the description. */
function askedMarks(candidates) {
  const words = candidates
    .filter((candidate) => !candidate.is_outdated)
    .map(askedSkills)
    .flatMap(({ found, missing }) => [...found, ...missing]);
  return [{ words: [...new Set(words)], tone: "tone-info" }];
}
