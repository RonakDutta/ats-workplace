import React from "react";
import { ChoiceMenu } from "../../components/ui/ChoicePicker";
import { STAGES } from "../../lib/jobs";

/** How far this application got, opening a menu to change it. */
export default function StageMenu({ job, onChange, text }) {
  return (
    <ChoiceMenu
      label={`Stage of ${job.title}`}
      options={STAGES}
      value={job.stage}
      text={text}
      onChange={(stage) => onChange(job, stage)}
    />
  );
}
