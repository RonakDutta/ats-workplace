import React from "react";
import { Link, NavLink } from "react-router-dom";
import { Settings } from "lucide-react";
import Logo from "../../components/Logo";
import Segmented from "../../components/ui/Segmented";
import useAccountSwitch from "../account/useAccountSwitch";
import { NAVIGATION } from "./navigation";
import { cn } from "../../lib/cn";
import { getAccountType } from "../../lib/session";

const linkClasses = ({ isActive }) =>
  cn(
    "flex items-center gap-2.5 min-h-11 pointer-fine:min-h-8.5 px-2.5 rounded-md transition-colors duration-150",
    isActive ? "bg-accent-soft text-accent font-semibold" : "text-muted hover:bg-hover hover:text-ink",
  );

const MODES = [
  { value: "seeker", label: "Personal" },
  { value: "recruiter", label: "Hiring" },
];

/** Which side of the app this is, and its few pages. */
export default function Sidebar() {
  const { change, saving } = useAccountSwitch();
  const mode = getAccountType();

  return (
    <div className="flex flex-col h-full bg-sheet border-r border-line pt-[env(safe-area-inset-top,0px)] pb-[max(0.75rem,env(safe-area-inset-bottom,0px))]">
      <div className="flex items-center h-14 px-4 shrink-0">
        <Link to="/" aria-label="ATS Workplace, home" className="flex rounded-md">
          <Logo />
        </Link>
      </div>
      <div className="px-3 pt-2 pb-4">
        <Segmented
          label="What you are using this for"
          options={MODES}
          value={mode}
          disabled={saving}
          onChange={(next) => next !== mode && change(next)}
          className="flex w-full"
        />
      </div>
      <nav aria-label="Main" className="flex flex-1 flex-col gap-0.5 px-3 overflow-y-auto">
        {NAVIGATION[mode].map(({ to, label, icon: Icon, end }) => (
          <NavLink key={to} to={to} end={end} className={linkClasses}>
            <Icon className="size-4.5 shrink-0" />
            {label}
          </NavLink>
        ))}
        <NavLink to="/settings" className={(state) => cn(linkClasses(state), "mt-auto")}>
          <Settings className="size-4.5 shrink-0" />
          Settings
        </NavLink>
      </nav>
    </div>
  );
}
