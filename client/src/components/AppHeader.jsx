import React from "react";
import { Link, NavLink, useNavigate } from "react-router-dom";
import { LogOut, Menu as MenuIcon, Plus, Settings } from "lucide-react";
import Logo from "./Logo";
import { ButtonLink } from "./ui/Button";
import Menu, { MenuItem, MenuSeparator } from "./ui/Menu";
import useSignOut from "../hooks/useSignOut";
import { getAccountType, getUser, initials } from "../lib/session";
import { cn } from "../lib/cn";

const NAVIGATION = {
  recruiter: {
    links: [
      { to: "/", label: "Home", end: true },
      { to: "/candidates", label: "Candidates" },
      { to: "/insights", label: "Insights" },
    ],
    action: { to: "/new", label: "New role" },
  },
  seeker: {
    links: [{ to: "/", label: "My jobs", end: true }],
    action: { to: "/check", label: "Check a job" },
  },
};

export default function AppHeader() {
  const navigate = useNavigate();
  const signOut = useSignOut();
  const user = getUser();
  const { links, action } = NAVIGATION[getAccountType()];

  const accountItems = (
    <>
      <MenuItem icon={Settings} onClick={() => navigate("/settings")}>
        Settings
      </MenuItem>
      <MenuItem icon={LogOut} onClick={signOut}>
        Sign out
      </MenuItem>
    </>
  );

  return (
    <header className="mx-auto max-w-[72rem] h-18 px-4 sm:px-6 flex items-center gap-4 sm:gap-8 print:hidden">
      <Link to="/" aria-label="ATS Workplace, home" className="flex">
        <Logo />
      </Link>

      <nav aria-label="Main" className="hidden md:flex items-center gap-1 text-[15px]">
        {links.map(({ to, label, end }) => (
          <NavLink
            key={to}
            to={to}
            end={end}
            className={({ isActive }) =>
              cn(
                "px-3.5 py-2 rounded-full transition-colors duration-150",
                isActive ? "bg-sheet text-ink font-semibold shadow-sheet" : "text-muted hover:text-ink hover:bg-fill",
              )
            }
          >
            {label}
          </NavLink>
        ))}
      </nav>

      <div className="ml-auto flex items-center gap-2 sm:gap-3">
        <ButtonLink to={action.to} variant="primary" className="max-sm:px-3">
          <Plus className="size-4" />
          {action.label}
        </ButtonLink>

        <div className="hidden md:block">
          <Menu
            trigger={(props) => (
              <button
                {...props}
                aria-label="Account"
                className="size-10 rounded-full bg-fill text-[14px] font-semibold text-muted hover:text-ink"
              >
                {initials(user?.name)}
              </button>
            )}
          >
            <p className="px-2.5 pt-1.5 pb-2 text-[14px] text-faint truncate">{user?.email}</p>
            <MenuSeparator />
            {accountItems}
          </Menu>
        </div>

        <div className="md:hidden">
          <Menu
            trigger={(props) => (
              <button
                {...props}
                aria-label="Menu"
                className="size-10 -mr-2 rounded-xl flex items-center justify-center text-ink hover:bg-fill"
              >
                <MenuIcon className="size-5" />
              </button>
            )}
          >
            {links.map(({ to, label }) => (
              <MenuItem key={to} onClick={() => navigate(to)}>
                {label}
              </MenuItem>
            ))}
            <MenuSeparator />
            {accountItems}
          </Menu>
        </div>
      </div>
    </header>
  );
}
