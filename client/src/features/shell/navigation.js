import { Briefcase, FileText, Gauge, LayoutDashboard, ListChecks, Users } from "lucide-react";

/** The pages of each kind of account, for the sidebar and the search. */
export const NAVIGATION = {
  seeker: [
    { to: "/", label: "Overview", icon: LayoutDashboard, end: true },
    { to: "/score", label: "Score a resume", icon: Gauge },
    { to: "/scores", label: "My scores", icon: ListChecks },
    { to: "/resumes", label: "My resumes", icon: FileText },
  ],
  recruiter: [
    { to: "/", label: "Overview", icon: LayoutDashboard, end: true },
    { to: "/roles", label: "Roles", icon: Briefcase },
    { to: "/candidates", label: "Candidates", icon: Users },
  ],
};
