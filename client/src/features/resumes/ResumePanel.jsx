import React from "react";
import { X } from "lucide-react";
import { Chip, Chips, Section } from "../../components/Card";
import Highlight from "../../components/Highlight";
import { IconButton } from "../../components/ui/Button";
import { LoadError } from "../../components/ui/EmptyState";
import SidePanel from "../../components/ui/SidePanel";
import { SkeletonRows } from "../../components/ui/Skeleton";
import useLoad from "../../hooks/useLoad";
import { formatYears } from "../../lib/candidates";
import { getResumeById } from "../../services/api";

/** A resume the way the scoring sees it: only what could be read from the PDF. */
export default function ResumePanel({ resume, onClose }) {
  const { data, failed, retry } = useLoad(getResumeById, resume.id);
  const { name, email, phone, years_experience } = resume.profile;
  const facts = [name, formatYears(years_experience), email, phone].filter(Boolean);

  return (
    <SidePanel label={resume.name} onClose={onClose}>
      <div className="flex items-center justify-between gap-4 min-h-13 pt-[env(safe-area-inset-top,0px)] pl-4 pr-2 sm:pl-6 sm:pr-4 border-b border-line shrink-0">
        <h2 className="font-display text-[18px] font-bold truncate">{resume.name}</h2>
        <IconButton icon={X} label="Close (Esc)" onClick={onClose} />
      </div>
      <div className="flex-1 overflow-y-auto overscroll-contain sm:[scrollbar-gutter:stable] px-4 sm:px-6 py-5 pb-[max(1.25rem,env(safe-area-inset-bottom,0px))] space-y-7">
        <Section title="What we could read" hint="If something is missing here, it cannot count towards a score">
          <p className="mb-4 text-muted break-words">
            {facts.length > 0 ? facts.join(", ") : "No name, contact details or dates were found."}
          </p>
          {resume.skills.length > 0 ? (
            <Chips>
              {resume.skills.map((skill) => (
                <Chip key={skill} tone="tone-green">
                  {skill}
                </Chip>
              ))}
            </Chips>
          ) : (
            <p className="text-muted">No known skills were found.</p>
          )}
        </Section>
        <Section title="Full text">
          {data ? (
            <div className="p-4 sm:px-6 sm:py-5 rounded-sm bg-white text-[#17193a] shadow-paper">
              <p className="whitespace-pre-line text-[14px] leading-relaxed break-words">
                <Highlight text={data.resume_text} marks={[{ words: data.skills, tone: "tone-green" }]} />
              </p>
            </div>
          ) : failed ? (
            <LoadError what="the text" onRetry={retry} />
          ) : (
            <SkeletonRows rows={4} />
          )}
        </Section>
      </div>
    </SidePanel>
  );
}
