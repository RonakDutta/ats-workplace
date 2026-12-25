import { useState } from "react";
import toast from "react-hot-toast";
import { plural } from "../lib/format";
import { scoringOptions } from "../lib/settings";
import { checkJob, errorMessage } from "../services/api";

/**
 * Scores resumes against jobs, one at a time so the progress is real.
 * `checks` are `{ jobId, jobTitle, resumeId, resumeName }`. `onJob` gets the job
 * after each one. A check that fails does not stop the rest.
 */
export default function useJobChecks(onJob) {
  const [progress, setProgress] = useState(null);

  const run = async (checks) => {
    const failures = [];
    for (const [index, { jobId, jobTitle, resumeId, resumeName }] of checks.entries()) {
      setProgress({ done: index, total: checks.length, label: `${resumeName} for ${jobTitle}` });
      try {
        const job = await checkJob(jobId, resumeId, scoringOptions());
        onJob?.(job);
      } catch (error) {
        failures.push(errorMessage(error));
      }
    }
    setProgress(null);
    if (failures.length > 0) {
      toast.error(`${plural(failures.length, "check")} did not work. ${failures[0]}`, { duration: 7000 });
    }
    return failures.length === 0;
  };

  return { progress, run };
}
