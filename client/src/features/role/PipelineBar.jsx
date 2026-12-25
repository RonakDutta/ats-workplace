import React from "react";
import { STATUSES } from "../../lib/candidates";
import { cn } from "../../lib/cn";

/** How far a role is: one bar split by decision. `role` comes from the list of roles. */
export default function PipelineBar({ role }) {
  const parts = STATUSES.map((status) => ({ ...status, count: role[`${status.id}_count`] })).filter(({ count }) => count > 0);
  if (parts.length === 0) return <span className="text-[14px] text-faint">No resumes yet</span>;

  return (
    <span className="block" title={parts.map(({ label, count }) => `${label}: ${count}`).join("\n")}>
      <span aria-hidden="true" className="flex gap-0.5 h-2.5 w-full max-w-48">
        {parts.map(({ id, tone, count }) => (
          <span key={id} className={cn("rounded-[2px] bg-tone-mark", tone)} style={{ flexGrow: count }} />
        ))}
      </span>
      <span className="block mt-1 text-[14px] text-faint">
        {role.new_count > 0 ? `${role.new_count} to review` : "All reviewed"}
        {role.shortlisted_count > 0 && `, ${role.shortlisted_count} shortlisted`}
      </span>
    </span>
  );
}
