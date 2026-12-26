import React, { useEffect } from "react";
import { ChevronDown, ChevronUp, Maximize2, Trash2, X } from "lucide-react";
import { useNavigate } from "react-router-dom";
import { Section } from "../../components/Card";
import { IconButton } from "../../components/ui/Button";
import SidePanel from "../../components/ui/SidePanel";
import CandidateReport, { Contact } from "./CandidateReport";
import Notes from "./Notes";
import { candidatePath, displayName } from "../../lib/candidates";

const DECISION_KEYS = { s: "shortlisted", m: "maybe", r: "rejected" };

/**
 * One candidate beside the list. `list` is what the page shows right now, so
 * next and previous follow its order. The keyboard works too, to get through a
 * pile of resumes quickly.
 */
export default function CandidatePanel({ candidate, list, onOpen, onClose, actions }) {
  const navigate = useNavigate();
  const index = list.findIndex(({ id }) => id === candidate.id);
  const previous = list[index - 1];
  const next = index === -1 ? undefined : list[index + 1];

  useEffect(() => {
    const onKeyDown = (event) => {
      if (event.ctrlKey || event.metaKey || event.altKey) return;
      if (event.target.closest?.("input, textarea, select, [role=menu], [role=dialog]")) return;

      const key = event.key.toLowerCase();
      if (key === "j" && next) onOpen(next?.id);
      else if (key === "k" && previous) onOpen(previous?.id);
      else if (DECISION_KEYS[key]) actions.setStatus([candidate], DECISION_KEYS[key]);
    };
    document.addEventListener("keydown", onKeyDown);
    return () => document.removeEventListener("keydown", onKeyDown);
  });

  const handleDelete = () => {
    actions.remove([candidate]);
    const neighbour = next ?? previous;
    if (neighbour) onOpen(neighbour.id);
    else onClose();
  };

  return (
    <SidePanel label={`Report for ${displayName(candidate)}`} onClose={onClose}>
      <div className="flex items-center gap-0.5 sm:gap-1 min-h-13 pt-[env(safe-area-inset-top,0px)] px-2 sm:px-4 border-b border-line shrink-0">
        <IconButton icon={ChevronUp} label="Previous (K)" disabled={!previous} onClick={() => onOpen(previous?.id)} />
        <IconButton icon={ChevronDown} label="Next (J)" disabled={!next} onClick={() => onOpen(next?.id)} />
        {index !== -1 && (
          <span className="ml-1 text-[14px] text-faint tabular-nums whitespace-nowrap">
            {index + 1} of {list.length}
          </span>
        )}
        <span className="flex-1" />
        <IconButton icon={Maximize2} label="Open full report" onClick={() => navigate(candidatePath(candidate))} />
        <IconButton icon={Trash2} label="Delete" onClick={handleDelete} />
        <IconButton icon={X} label="Close (Esc)" onClick={onClose} />
      </div>

      <div key={candidate.id} className="@container flex-1 overflow-y-auto overscroll-contain sm:[scrollbar-gutter:stable] px-4 sm:px-6 py-5 pb-[max(1.25rem,env(safe-area-inset-bottom,0px))]">
        <h2 className="font-display text-[25px] leading-tight font-bold tracking-tight break-words">{displayName(candidate)}</h2>
        <p className="text-muted">For {candidate.role_title}</p>
        <Contact candidate={candidate} />
        <div className="mt-5">
          <CandidateReport
            candidate={candidate}
            onStatus={(status) => actions.setStatus([candidate], status)}
            notes={
              <Section title="Notes" hint="Only you can see these">
                <Notes value={candidate.notes ?? ""} onSave={(notes) => actions.setNotes(candidate.id, notes)} />
              </Section>
            }
          />
        </div>
      </div>

      <p className="hidden pointer-fine:sm:flex gap-4 px-6 py-2.5 border-t border-line text-[13px] text-faint">
        <Keys keys={["J", "K"]}>Next, previous</Keys>
        <Keys keys={["S"]}>Shortlist</Keys>
        <Keys keys={["M"]}>Maybe</Keys>
        <Keys keys={["R"]}>Reject</Keys>
      </p>
    </SidePanel>
  );
}

function Keys({ keys, children }) {
  return (
    <span className="inline-flex items-center gap-1">
      {keys.map((key) => (
        <kbd key={key} className="px-1.5 rounded bg-fill font-sans font-semibold text-muted">
          {key}
        </kbd>
      ))}
      {children}
    </span>
  );
}
