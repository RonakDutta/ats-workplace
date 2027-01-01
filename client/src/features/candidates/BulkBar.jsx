import React from "react";
import { ChevronDown, Columns3, Download, Trash2, X } from "lucide-react";
import Button, { ButtonLink, IconButton } from "../../components/ui/Button";
import Menu, { MenuItem } from "../../components/ui/Menu";
import { STATUSES } from "../../lib/candidates";
import { candidatesToCsv, downloadCsv } from "../../lib/csv";

const MAX_COMPARED = 3;

/** What can be done with the people that are ticked. It floats over the bottom of the page. */
export default function BulkBar({ selected, onClear, actions, compareIn }) {
  if (selected.length === 0) return null;
  const canCompare = compareIn && selected.length > 1 && selected.length <= MAX_COMPARED;

  const run = (action) => () => {
    action();
    onClear();
  };

  return (
    <div className="sticky bottom-[max(1rem,env(safe-area-inset-bottom,0px))] z-20 flex justify-center mt-4 pointer-events-none">
      <div
        role="toolbar"
        aria-label="Selected candidates"
        className="pointer-events-auto flex flex-wrap items-center justify-center gap-1.5 max-w-full pl-4 pr-2 py-2 rounded-xl bg-sheet shadow-float"
      >
        <span className="mr-1.5 font-medium tabular-nums whitespace-nowrap">{selected.length} selected</span>
        <Menu
          align="start"
          width={176}
          trigger={(props) => (
            <Button {...props} size="sm" variant="primary">
              Decide
              <ChevronDown className="size-3.5" />
            </Button>
          )}
        >
          {STATUSES.map(({ id, label }) => (
            <MenuItem key={id} onClick={run(() => actions.setStatus(selected, id))}>
              {label}
            </MenuItem>
          ))}
        </Menu>
        {canCompare && (
          <ButtonLink to={`/roles/${compareIn}/compare?ids=${selected.map(({ id }) => id).join(",")}`} size="sm">
            <Columns3 className="size-4" />
            Compare
          </ButtonLink>
        )}
        <IconButton icon={Download} label="Export as CSV" onClick={() => downloadCsv("candidates.csv", candidatesToCsv(selected))} />
        <IconButton icon={Trash2} label="Delete" onClick={run(() => actions.remove(selected))} />
        <IconButton icon={X} label="Clear selection" onClick={onClear} />
      </div>
    </div>
  );
}
