import { useState } from "react";
import toast from "react-hot-toast";
import { getToken, setSession } from "../../lib/session";
import { finishDeletes } from "../../lib/undo";
import { changeAccountType, errorMessage } from "../../services/api";

/** Switches between hiring and looking for a job. */
export default function useAccountSwitch() {
  const [saving, setSaving] = useState(false);

  const change = async (type) => {
    setSaving(true);
    try {
      await finishDeletes();
      setSession(getToken(), await changeAccountType(type));
      // The sidebar and home page depend on this, so start again from the home page.
      window.location.assign("/");
    } catch (error) {
      toast.error(errorMessage(error));
      setSaving(false);
    }
  };
  return { change, saving };
}
