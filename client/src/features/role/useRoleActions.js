import { useLocation, useNavigate } from "react-router-dom";
import toast from "react-hot-toast";
import { useConfirm } from "../../components/ui/confirm-context";
import { clearCache } from "../../lib/cache";
import { REFRESH, announce } from "../../lib/events";
import { plural } from "../../lib/format";
import { createRole, deleteRole, errorMessage, getRoleById, renameRole } from "../../services/api";

/** Rename, duplicate and delete, for a role from any list. */
export default function useRoleActions() {
  const navigate = useNavigate();
  const { pathname } = useLocation();
  const confirm = useConfirm();

  const attempt = async (action) => {
    try {
      await action();
    } catch (error) {
      toast.error(errorMessage(error));
    }
  };

  const rename = async (role) => {
    const title = await confirm({
      title: "Rename role",
      input: { label: "Role name", value: role.title },
      confirmLabel: "Rename",
    });
    if (!title || title === role.title) return;
    await attempt(async () => {
      await renameRole(role.id, title);
      announce(REFRESH);
    });
  };

  const duplicate = (role) =>
    attempt(async () => {
      const { role: original } = await getRoleById(role.id);
      const copy = await createRole({ title: `${original.title} (copy)`, description: original.description });
      toast.success("Role duplicated, without its candidates");
      navigate(`/roles/${copy.id}?tab=description`);
    });

  const remove = async (role, candidateCount) => {
    const ok = await confirm({
      title: `Delete ${role.title}?`,
      description:
        candidateCount > 0
          ? `This also deletes ${plural(candidateCount, "candidate")} and your notes. It cannot be undone.`
          : "It cannot be undone.",
      confirmLabel: "Delete role",
      destructive: true,
    });
    if (!ok) return;
    await attempt(async () => {
      await deleteRole(role.id);
      toast.success("Role deleted");
      clearCache();
      if (pathname.startsWith(`/roles/${role.id}`)) navigate("/roles");
      else announce(REFRESH);
    });
  };

  return { rename, duplicate, remove };
}
