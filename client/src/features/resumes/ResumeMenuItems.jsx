import React from "react";
import { FileUp, Pencil, Trash2 } from "lucide-react";
import { MenuItem, MenuSeparator } from "../../components/ui/Menu";

/** The same actions wherever a resume has a menu. `actions` come from `useResumeActions`. */
export default function ResumeMenuItems({ resume, actions }) {
  return (
    <>
      <MenuItem icon={FileUp} onClick={() => actions.replace(resume.id)}>
        Upload a new version
      </MenuItem>
      <MenuItem icon={Pencil} onClick={() => actions.rename(resume)}>
        Rename
      </MenuItem>
      <MenuSeparator />
      <MenuItem icon={Trash2} danger onClick={() => actions.remove(resume)}>
        Delete
      </MenuItem>
    </>
  );
}
