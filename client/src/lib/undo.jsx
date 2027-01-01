import React from "react";
import toast from "react-hot-toast";
import { clearCache } from "./cache";
import { REFRESH, announce } from "./events";

const UNDO_TIME = 6000;

// What was deleted on screen but not on the server yet, by id.
const waiting = new Map();

/** Lists from the server leave these out, so nothing comes back while it waits. */
export const isDeleted = (id) => waiting.has(id);

/**
 * Deletes after a short wait, with an Undo button in between. The page takes the
 * items off the screen itself; undoing makes it load them again.
 * `commit` does the real delete and returns a promise.
 */
export function deleteWithUndo({ ids, message, commit }) {
  const forget = () => ids.forEach((id) => waiting.delete(id));

  const finish = async () => {
    clearTimeout(timer);
    try {
      await commit();
      forget();
    } catch {
      forget();
      toast.error("That could not be deleted, so it is back.");
      announce(REFRESH);
    }
  };
  const timer = setTimeout(finish, UNDO_TIME);
  ids.forEach((id) => waiting.set(id, finish));
  clearCache();

  const undo = (toastId) => {
    clearTimeout(timer);
    forget();
    toast.dismiss(toastId);
    announce(REFRESH);
  };

  toast(
    ({ id }) => (
      <span className="flex items-center gap-4">
        {message}
        <button type="button" onClick={() => undo(id)} className="font-semibold underline underline-offset-3">
          Undo
        </button>
      </span>
    ),
    { duration: UNDO_TIME - 500 },
  );
}

/** Carries out every waiting delete now, before signing out or leaving the app. */
export const finishDeletes = () => Promise.all([...new Set(waiting.values())].map((finish) => finish()));
