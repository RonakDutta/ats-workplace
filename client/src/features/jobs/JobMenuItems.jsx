import React from "react";
import { Pencil, Trash2 } from "lucide-react";
import { MenuItem, MenuSeparator } from "../../components/ui/Menu";
import useJobActions from "./useJobActions";

/** The same actions wherever a scored job has a menu. */
export default function JobMenuItems({ job }) {
  const { rename, remove } = useJobActions();
  return (
    <>
      <MenuItem icon={Pencil} onClick={() => rename(job)}>
        Rename
      </MenuItem>
      <MenuSeparator />
      <MenuItem icon={Trash2} danger onClick={() => remove(job)}>
        Delete
      </MenuItem>
    </>
  );
}
