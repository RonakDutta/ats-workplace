import { useState } from "react";
import toast from "react-hot-toast";
import { scoringOptions } from "../lib/settings";
import { checkJob, errorMessage, updateJob } from "../services/api";

/**
 * Scores one resume against one saved job and makes that the score the job
 * shows. `score` gives the job, or null when it did not work and was explained.
 */
export default function useScoreJob() {
  const [scoringId, setScoringId] = useState(null);

  const score = async (jobId, resumeId) => {
    setScoringId(resumeId);
    try {
      await checkJob(jobId, resumeId, scoringOptions());
      return await updateJob(jobId, { resume_id: resumeId });
    } catch (error) {
      toast.error(errorMessage(error), { duration: 7000 });
      return null;
    } finally {
      setScoringId(null);
    }
  };

  return { scoringId, score };
}
