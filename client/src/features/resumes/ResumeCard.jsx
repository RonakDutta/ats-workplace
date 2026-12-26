import React from "react";
import { FileUp, MoreHorizontal, Pencil, Trash2 } from "lucide-react";
import Highlight from "../../components/Highlight";
import { IconButton } from "../../components/ui/Button";
import Menu, { MenuItem, MenuSeparator } from "../../components/ui/Menu";
import useResumeActions from "./useResumeActions";
import { formatDate, plural } from "../../lib/format";

/** A resume as a small sheet of paper with its skills marked. `bestFor` is how many jobs it scores highest for. */
export default function ResumeCard({ resume, bestFor, onOpen }) {
  const { rename, replace, remove, replacing } = useResumeActions();

  return (
    <article className="relative flex flex-col rounded-xl border border-line bg-sheet overflow-hidden group">
      <div aria-hidden="true" className="h-44 sm:h-56 px-5 sm:px-7 pt-5 sm:pt-6 overflow-hidden bg-sunken border-b border-line">
        <div className="h-full px-5 pt-4 overflow-hidden bg-white text-[#17193a] shadow-paper rounded-t-sm transition-transform duration-150 group-hover:-translate-y-1">
          <p className="whitespace-pre-line text-[8.5px] leading-[1.65] break-words">
            <Highlight text={resume.excerpt} marks={[{ words: resume.skills, tone: "tone-green" }]} />
          </p>
        </div>
      </div>

      <div className="flex items-start gap-2 p-4">
        <div className="flex-1 min-w-0">
          <button
            type="button"
            onClick={onOpen}
            className="block max-w-full truncate font-display text-[17px] font-bold text-left after:absolute after:inset-0 after:rounded-xl"
          >
            {resume.name}
          </button>
          <p className="text-[14px] text-muted">
            {plural(resume.skills.length, "skill")} found
            {bestFor > 0 && `, best for ${plural(bestFor, "job")}`}
          </p>
          <p className="text-[14px] text-faint truncate">
            {replacing ? "Reading the new version" : `${resume.filename}, ${formatDate(resume.updated_at)}`}
          </p>
        </div>
        <span className="relative z-10 -mr-1.5 -mt-1">
          <Menu
            width={220}
            trigger={(props) => <IconButton {...props} icon={MoreHorizontal} label={`Actions for ${resume.name}`} disabled={replacing} />}
          >
            <MenuItem icon={Pencil} onClick={() => rename(resume)}>
              Rename
            </MenuItem>
            <MenuItem icon={FileUp} onClick={() => replace(resume.id)}>
              Upload a new version
            </MenuItem>
            <MenuSeparator />
            <MenuItem icon={Trash2} danger onClick={() => remove(resume)}>
              Delete resume
            </MenuItem>
          </Menu>
        </span>
      </div>
    </article>
  );
}
