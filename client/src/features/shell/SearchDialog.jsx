import React, { useEffect, useRef, useState } from "react";
import { useNavigate } from "react-router-dom";
import { Briefcase, FileText, Search, Settings, User } from "lucide-react";
import Modal from "../../components/ui/Modal";
import { NAVIGATION } from "./navigation";
import { candidatePath, displayName } from "../../lib/candidates";
import { cn } from "../../lib/cn";
import { getAccountType } from "../../lib/session";
import { getAllCandidates } from "../../services/api";

const MAX_RESULTS = 9;

/** Jump to any page, role, person, job or resume by typing part of its name. */
export default function SearchDialog({ open, onClose, data }) {
  return (
    <Modal open={open} onClose={onClose} label="Search" placement="top">
      <SearchForm data={data} onClose={onClose} />
    </Modal>
  );
}

function SearchForm({ data, onClose }) {
  const navigate = useNavigate();
  const [query, setQuery] = useState("");
  const [active, setActive] = useState(0);
  const [candidates, setCandidates] = useState([]);
  const listRef = useRef(null);

  useEffect(() => {
    if (getAccountType() === "recruiter") getAllCandidates().then(setCandidates, () => {});
  }, []);

  const results = search(listTargets(data, candidates), query);

  const go = (target) => {
    onClose();
    navigate(target.to);
  };

  const handleKeyDown = (event) => {
    if (event.key === "Enter" && results[active]) go(results[active]);
    const step = { ArrowDown: 1, ArrowUp: -1 }[event.key];
    if (!step || results.length === 0) return;
    event.preventDefault();
    const next = (active + step + results.length) % results.length;
    setActive(next);
    listRef.current?.children[next]?.scrollIntoView({ block: "nearest" });
  };

  return (
    <>
      <div className="flex items-center gap-2.5 pl-4 pr-2 sm:pr-4 border-b border-line">
        <Search className="size-5 shrink-0 text-faint" />
        <input
          data-autofocus
          role="combobox"
          aria-expanded="true"
          aria-controls="search-results"
          aria-activedescendant={results[active] ? `result-${active}` : undefined}
          aria-label="Search"
          value={query}
          placeholder={getAccountType() === "recruiter" ? "Find a role, person or page" : "Find a job, resume or page"}
          onChange={(event) => {
            setQuery(event.target.value);
            setActive(0);
          }}
          onKeyDown={handleKeyDown}
          className="flex-1 min-w-0 h-13 sm:h-14 bg-transparent text-[16px] sm:text-[17px] placeholder:text-faint focus:outline-none"
        />
        <button
          type="button"
          onClick={onClose}
          className="sm:hidden shrink-0 h-9 px-2.5 rounded-lg text-[14.5px] font-semibold text-accent hover:bg-hover"
        >
          Cancel
        </button>
      </div>
      <ul ref={listRef} id="search-results" role="listbox" aria-label="Results" className="p-2 max-h-[55dvh] overflow-y-auto overscroll-contain">
        {results.map((target, index) => (
          <li
            key={target.to}
            id={`result-${index}`}
            role="option"
            aria-selected={index === active}
            onClick={() => go(target)}
            onPointerMove={() => setActive(index)}
            className={cn("flex items-center gap-3 min-h-11 pointer-fine:min-h-10 px-3 rounded-lg cursor-pointer", index === active && "bg-accent-soft")}
          >
            <target.icon className="size-4.5 shrink-0 text-faint" />
            <span className="font-medium truncate">{target.label}</span>
            <span className="ml-auto pl-3 text-[13.5px] sm:text-[14px] text-faint truncate max-w-28 sm:max-w-none">{target.kind}</span>
          </li>
        ))}
      </ul>
      {results.length === 0 && <p className="px-5 pb-6 text-muted">Nothing is called that. Try a shorter word.</p>}
    </>
  );
}

function listTargets(data, candidates) {
  const { links, action } = NAVIGATION[getAccountType()];
  return [
    { ...action, kind: "Create" },
    ...links.map((link) => ({ ...link, kind: "Page" })),
    { to: "/settings", label: "Settings", icon: Settings, kind: "Page" },
    ...(data?.roles ?? []).map(({ id, title }) => ({ to: `/role/${id}`, label: title, icon: Briefcase, kind: "Role" })),
    ...(data?.jobs ?? []).map(({ id, title }) => ({ to: `/job/${id}`, label: title, icon: Briefcase, kind: "Job" })),
    ...(data?.resumes ?? []).map(({ id, name }) => ({ to: `/resumes?open=${id}`, label: name, icon: FileText, kind: "Resume" })),
    ...candidates.map((candidate) => ({
      to: candidatePath(candidate),
      label: displayName(candidate),
      icon: User,
      kind: candidate.role_title,
    })),
  ];
}

/** Every word has to appear. Names that start with the query come first. */
function search(targets, query) {
  const text = query.trim().toLowerCase();
  if (!text) return targets.slice(0, MAX_RESULTS);
  const words = text.split(/\s+/);
  return targets
    .filter(({ label, kind }) => words.every((word) => `${label} ${kind}`.toLowerCase().includes(word)))
    .sort((a, b) => b.label.toLowerCase().startsWith(text) - a.label.toLowerCase().startsWith(text))
    .slice(0, MAX_RESULTS);
}
