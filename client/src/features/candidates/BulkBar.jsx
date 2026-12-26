import React from "react";
import { Columns3, Download, Trash2, X } from "lucide-react";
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
    <div className="sticky bottom-[max(1rem,env(safe-area-inset-bottom,0px))] z-20 flex justify-center mt-6 pointer-events-none">
      <div
        role="toolbar"
        aria-label="Selected candidates"
        className="on-side pointer-events-auto flex flex-wrap items-center justify-center gap-1 max-w-full pl-3 sm:pl-4 pr-1.5 py-1.5 rounded-xl bg-side text-side-ink shadow-float"
      >
        <span className="mr-1.5 sm:mr-2 text-[14.5px] sm:text-[15px] font-semibold tabular-nums whitespace-nowrap">{selected.length} selected</span>
        <Menu
          align="start"
          width={176}
          trigger={(props) => (
            <Button {...props} size="sm" variant="marker">
              Decide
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
          <ButtonLink
            to={`/role/${compareIn}/compare?ids=${selected.map(({ id }) => id).join(",")}`}
            size="sm"
            variant="ghost"
            className="text-side-ink hover:bg-side-hover hover:text-side-ink"
          >
            <Columns3 className="size-4" />
            Compare
          </ButtonLink>
        )}
        <BarButton icon={Download} label="Export as CSV" onClick={() => downloadCsv("candidates.csv", candidatesToCsv(selected))} />
        <BarButton icon={Trash2} label="Delete" onClick={run(() => actions.remove(selected))} />
        <BarButton icon={X} label="Clear selection" onClick={onClear} />
      </div>
    </div>
  );
}

function BarButton(props) {
  return <IconButton className="text-side-muted hover:bg-side-hover hover:text-side-ink" {...props} />;
}
