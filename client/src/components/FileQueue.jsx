import React from "react";
import { X } from "lucide-react";
import Button from "./ui/Button";
import { cn } from "../lib/cn";
import { formatSize } from "../lib/format";

/** Files waiting to be scored. `problems` holds the reason for any that failed. */
export default function FileQueue({ files, problems = [], onRemove, disabled }) {
  return (
    <ul className="divide-y divide-line border-y border-line">
      {files.map((file) => {
        const problem = problems.find(({ name }) => name === file.name);
        return (
          <li key={file.name} className="flex items-center gap-3 min-h-12 py-2 text-[15px]">
            <div className="flex-1 min-w-0">
              <p className="truncate">{file.name}</p>
              {problem && <p className="text-[14px] text-danger">{problem.reason}</p>}
            </div>
            <span className="text-faint tabular-nums shrink-0">{formatSize(file.size)}</span>
            <button
              type="button"
              onClick={() => onRemove(file)}
              disabled={disabled}
              aria-label={`Remove ${file.name}`}
              className="size-8 rounded-[3px] flex items-center justify-center text-faint hover:text-danger hover:bg-danger-soft disabled:opacity-40"
            >
              <X className="size-4" />
            </button>
          </li>
        );
      })}
    </ul>
  );
}

export function DropArea({ isDragActive, onBrowse, disabled }) {
  return (
    <div
      className={cn(
        "flex flex-wrap items-center justify-between gap-4 px-5 py-5 rounded-[4px] border border-dashed",
        isDragActive ? "border-accent bg-accent-soft" : "border-line-strong",
      )}
    >
      <div>
        <p className="font-medium">{isDragActive ? "Let go to add them" : "Drop resumes here"}</p>
        <p className="text-[14px] text-faint">PDF, up to 10 MB each</p>
      </div>
      <Button onClick={onBrowse} disabled={disabled}>
        Choose files
      </Button>
    </div>
  );
}

/** Covers the page while files are dragged over it. */
export function DropOverlay({ visible }) {
  if (!visible) return null;
  return (
    <div className="fixed inset-0 z-40 bg-scrim flex items-center justify-center p-6 pointer-events-none">
      <p className="bg-sheet shadow-float rounded-[3px] px-10 py-8 font-serif text-[22px] font-semibold">
        Let go to add these resumes
      </p>
    </div>
  );
}
