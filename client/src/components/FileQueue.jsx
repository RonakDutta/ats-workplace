import React from "react";
import { FileUp, X } from "lucide-react";
import Button, { IconButton } from "./ui/Button";
import { cn } from "../lib/cn";
import { formatSize } from "../lib/format";

/** Files waiting to be scored. `problems` holds the reason for any that failed. */
export default function FileQueue({ files, problems = [], onRemove, disabled }) {
  return (
    <ul className="border-t border-line">
      {files.map((file) => {
        const problem = problems.find(({ name }) => name === file.name);
        return (
          <li key={file.name} className="flex items-center gap-3 min-h-11 py-1.5 border-b border-line">
            <div className="flex-1 min-w-0">
              <p className="truncate font-medium">{file.name}</p>
              {problem && <p className="text-[14px] text-danger break-words">{problem.reason}</p>}
            </div>
            <span className="text-[14px] text-faint tabular-nums shrink-0">{formatSize(file.size)}</span>
            <IconButton icon={X} label={`Remove ${file.name}`} onClick={() => onRemove(file)} disabled={disabled} />
          </li>
        );
      })}
    </ul>
  );
}

/** Where to drop resumes. `large` is for a page that has nothing else on it yet. */
export function DropArea({ isDragActive, onBrowse, disabled, large, title = "Drop resumes here", hint = "PDF, up to 10 MB each", action = "Choose files" }) {
  return (
    <div
      className={cn(
        "flex flex-col items-center justify-center text-center rounded-xl border-2 border-dashed transition-colors duration-150",
        large ? "px-5 py-11 sm:px-6 sm:py-16" : "px-4 py-6 sm:px-5 sm:py-7",
        isDragActive ? "tone-yellow border-tone-mark bg-tone-soft" : "border-line-strong bg-sunken",
      )}
    >
      <FileUp className="size-7 text-accent" />
      <p className={cn("mt-3 font-display font-bold", large ? "text-[21px]" : "text-[17px]")}>
        {isDragActive ? "Let go to add them" : title}
      </p>
      <p className="mt-0.5 mb-4 text-[14.5px] text-faint">{hint}</p>
      <Button variant={large ? "primary" : "secondary"} onClick={onBrowse} disabled={disabled}>
        {action}
      </Button>
    </div>
  );
}

/** Covers the page while files are dragged over it. */
export function DropOverlay({ visible }) {
  if (!visible) return null;
  return (
    <div className="fixed inset-0 z-60 bg-scrim flex items-center justify-center p-6 pointer-events-none">
      <p className="tone-yellow swipe px-6 sm:px-8 py-4 sm:py-5 font-display text-[20px] sm:text-[26px] font-bold text-center">Let go to add these resumes</p>
    </div>
  );
}
