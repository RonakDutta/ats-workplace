import { useEffect, useState } from "react";
import { REFRESH, SAVED, listen } from "../../lib/events";
import { getAccountType } from "../../lib/session";
import { getAllJobs, getAllResumes, getAllRoles } from "../../services/api";

// Scoring many resumes saves many times in a row. One reload after it settles is enough.
const SETTLE = 400;

const LOAD = {
  recruiter: async () => ({ roles: await getAllRoles() }),
  seeker: async () => {
    const [jobs, resumes] = await Promise.all([getAllJobs(), getAllResumes()]);
    return { jobs, resumes };
  },
};

/** The roles, or the jobs and resumes, listed beside every page. Null until loaded. */
export default function useSidebarData() {
  const [data, setData] = useState(null);

  useEffect(() => {
    let timer;
    const load = () => LOAD[getAccountType()]().then(setData, () => {});
    const loadSoon = () => {
      clearTimeout(timer);
      timer = setTimeout(load, SETTLE);
    };
    load();
    const stop = [listen(SAVED, loadSoon), listen(REFRESH, loadSoon)];
    return () => {
      clearTimeout(timer);
      stop.forEach((end) => end());
    };
  }, []);

  return data;
}
