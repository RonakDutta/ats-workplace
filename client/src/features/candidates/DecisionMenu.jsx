import React from "react";
import { ChoiceMenu } from "../../components/ui/ChoicePicker";
import { STATUSES, displayName } from "../../lib/candidates";

/** The current decision, opening a menu to change it. */
export default function DecisionMenu({ candidate, onChange, text }) {
  return (
    <ChoiceMenu
      label={`Decision for ${displayName(candidate)}`}
      options={STATUSES}
      value={candidate.status}
      text={text}
      onChange={(status) => onChange([candidate], status)}
    />
  );
}
