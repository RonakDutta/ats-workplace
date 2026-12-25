import { BarChart3, Files, House, Plus, Users } from "lucide-react";

/** The fixed pages of each kind of account, for the sidebar and the search. */
export const NAVIGATION = {
  recruiter: {
    links: [
      { to: "/", label: "Home", icon: House, end: true },
      { to: "/candidates", label: "Candidates", icon: Users },
      { to: "/insights", label: "Insights", icon: BarChart3 },
    ],
    action: { to: "/new", label: "New role", icon: Plus },
  },
  seeker: {
    links: [
      { to: "/", label: "My jobs", icon: House, end: true },
      { to: "/resumes", label: "My resumes", icon: Files },
    ],
    action: { to: "/check", label: "Check a job", icon: Plus },
  },
};
