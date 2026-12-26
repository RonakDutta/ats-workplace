import React, { useState } from "react";
import { cn } from "../lib/cn";

/**
 * Columns of cards that can be dragged from one to another. `columns` are
 * `{ id, label, tone }`, `columnOf` says where an item belongs. Dragging needs a
 * mouse, so every card also has to offer a menu that does the same.
 */
export default function Board({ columns, items, columnOf, onMove, renderCard, emptyText }) {
  const [dragged, setDragged] = useState(null);
  const [over, setOver] = useState(null);

  const drop = (column) => {
    if (dragged && columnOf(dragged) !== column.id) onMove(dragged, column.id);
    setDragged(null);
    setOver(null);
  };

  return (
    <div className="-mx-4 sm:-mx-8 px-4 sm:px-8 overflow-x-auto overscroll-x-contain snap-x snap-proximity scroll-px-4 sm:scroll-px-8 pb-4">
      <div className="grid grid-flow-col auto-cols-[minmax(min(16.5rem,82vw),1fr)] sm:auto-cols-[minmax(14rem,1fr)] gap-3 items-stretch">
        {columns.map((column) => {
          const cards = items.filter((item) => columnOf(item) === column.id);
          const target = over === column.id && dragged && columnOf(dragged) !== column.id;
          return (
            <section
              key={column.id}
              aria-label={column.label}
              onDragOver={(event) => {
                if (!dragged) return;
                event.preventDefault();
                if (over !== column.id) setOver(column.id);
              }}
              onDragLeave={(event) => {
                if (!event.currentTarget.contains(event.relatedTarget)) setOver(null);
              }}
              onDrop={(event) => {
                event.preventDefault();
                drop(column);
              }}
              className={cn(
                "snap-start flex flex-col min-h-64 p-2 rounded-xl transition-colors duration-150",
                column.tone,
                target ? "bg-tone-soft" : "bg-sunken",
              )}
            >
              <h3 className="flex items-center justify-between px-1.5 pt-0.5 pb-2.5 text-[14px]">
                <span className="swipe px-2 py-0.5 font-bold">{column.label}</span>
                <span className="text-faint font-semibold tabular-nums">{cards.length}</span>
              </h3>
              <ul className="space-y-2">
                {cards.map((item) => (
                  <li
                    key={item.id}
                    draggable
                    onDragStart={(event) => {
                      event.dataTransfer.effectAllowed = "move";
                      event.dataTransfer.setData("text/plain", item.id);
                      setDragged(item);
                    }}
                    onDragEnd={() => {
                      setDragged(null);
                      setOver(null);
                    }}
                    className={cn("cursor-grab active:cursor-grabbing", dragged?.id === item.id && "opacity-40")}
                  >
                    {renderCard(item)}
                  </li>
                ))}
              </ul>
              {cards.length === 0 && <p className="px-1.5 py-2 text-[14px] text-faint">{emptyText}</p>}
            </section>
          );
        })}
      </div>
    </div>
  );
}
