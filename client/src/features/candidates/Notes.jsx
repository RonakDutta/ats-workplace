import React, { useEffect, useRef, useState } from "react";
import { Textarea } from "../../components/ui/Field";

const SAVE_DELAY = 800;
const LABELS = { saving: "Saving", saved: "Saved", failed: "Not saved. Keep typing to try again." };

/** Notes that save by themselves shortly after typing stops, or on leaving. */
export default function Notes({ value, onSave }) {
  const [text, setText] = useState(value);
  const [state, setState] = useState(null);
  const pending = useRef(null);

  const save = async (next) => {
    pending.current = null;
    setState("saving");
    setState((await onSave(next)) ? "saved" : "failed");
  };

  const handleChange = (event) => {
    const next = event.target.value;
    setText(next);
    setState(null);
    clearTimeout(pending.current?.timer);
    pending.current = { flush: () => onSave(next), timer: setTimeout(() => save(next), SAVE_DELAY) };
  };

  useEffect(
    () => () => {
      if (!pending.current) return;
      clearTimeout(pending.current.timer);
      pending.current.flush();
    },
    [],
  );

  return (
    <>
      <Textarea
        value={text}
        onChange={handleChange}
        maxLength={5000}
        aria-label="Notes"
        placeholder="Interview questions, impressions, next steps"
        className="min-h-28 print:hidden"
      />
      <p className="hidden print:block whitespace-pre-wrap">{text || "None"}</p>
      <p role="status" className="mt-1.5 h-5 text-[14px] text-faint print:hidden">
        {LABELS[state]}
      </p>
    </>
  );
}
