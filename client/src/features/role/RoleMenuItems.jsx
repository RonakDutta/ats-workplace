import React from "react";
import { Copy, Pencil, Trash2 } from "lucide-react";
import { MenuItem, MenuSeparator } from "../../components/ui/Menu";
import useRoleActions from "./useRoleActions";

/** The same three actions wherever a role has a menu. */
export default function RoleMenuItems({ role, candidateCount, disabled }) {
  const { rename, duplicate, remove } = useRoleActions();
  return (
    <>
      <MenuItem icon={Pencil} onClick={() => rename(role)}>
        Rename
      </MenuItem>
      <MenuItem icon={Copy} onClick={() => duplicate(role)}>
        Duplicate
      </MenuItem>
      <MenuSeparator />
      <MenuItem icon={Trash2} danger onClick={() => remove(role, candidateCount)} disabled={disabled}>
        Delete role
      </MenuItem>
    </>
  );
}
