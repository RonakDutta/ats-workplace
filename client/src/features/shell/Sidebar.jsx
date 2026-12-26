import React from "react";
import { Link, NavLink, useNavigate } from "react-router-dom";
import { ChevronsUpDown, LogOut, MoreHorizontal, PanelLeftClose, Plus, Repeat, Search, Settings, X } from "lucide-react";
import Logo from "../../components/Logo";
import { ButtonLink, IconButton } from "../../components/ui/Button";
import Menu, { MenuItem, MenuSeparator } from "../../components/ui/Menu";
import useAccountSwitch from "../account/useAccountSwitch";
import JobMenuItems from "../jobs/JobMenuItems";
import RoleMenuItems from "../role/RoleMenuItems";
import useSignOut from "../../hooks/useSignOut";
import { NAVIGATION } from "./navigation";
import { cn } from "../../lib/cn";
import { tierFor } from "../../lib/score";
import { getAccountType, getUser, initials } from "../../lib/session";

const SIDE_BUTTON = "text-side-muted hover:bg-side-active hover:text-side-ink";

const linkClasses = ({ isActive }) =>
  cn(
    "flex items-center gap-2.5 min-h-11 pointer-fine:min-h-8.5 px-2.5 rounded-lg font-medium transition-colors duration-150",
    isActive ? "bg-side-active text-side-ink" : "text-side-muted hover:bg-side-hover hover:text-side-ink",
  );

/** Navigation, with every role or job one click away. `data` is null while it loads. */
export default function Sidebar({ data, onSearch, onHide, inDrawer }) {
  const { links, action } = NAVIGATION[getAccountType()];

  return (
    <div
      className={cn(
        "on-side flex flex-col h-full bg-side text-side-ink",
        inDrawer && "pt-[env(safe-area-inset-top,0px)] pb-[env(safe-area-inset-bottom,0px)] pl-[env(safe-area-inset-left,0px)]",
      )}
    >
      <div className="flex items-center justify-between h-15 pl-4 pr-2 shrink-0">
        <Link to="/" aria-label="ATS Workplace, home" className="rounded-lg">
          <Logo />
        </Link>
        <IconButton
          icon={inDrawer ? X : PanelLeftClose}
          label={inDrawer ? "Close menu" : "Hide sidebar"}
          onClick={onHide}
          className={SIDE_BUTTON}
        />
      </div>

      <div className="px-3 pb-3 space-y-2 shrink-0">
        <ButtonLink to={action.to} variant="marker" className="w-full">
          <action.icon className="size-4.5" />
          {action.label}
        </ButtonLink>
        <button
          type="button"
          onClick={onSearch}
          className="w-full flex items-center gap-2.5 h-11 pointer-fine:h-9 px-2.5 rounded-lg border border-side-line text-side-muted hover:bg-side-hover hover:text-side-ink"
        >
          <Search className="size-4" />
          Search
          <kbd className="hidden pointer-fine:inline ml-auto font-sans text-[13px]">Ctrl K</kbd>
        </button>
      </div>

      <div className="flex-1 min-h-0 overflow-y-auto overflow-x-hidden overscroll-contain px-3 pb-4 [scrollbar-width:thin] [scrollbar-color:var(--side-active)_transparent]">
        <nav aria-label="Main" className="space-y-0.5">
          {links.map(({ to, label, icon: Icon, end }) => (
            <NavLink key={to} to={to} end={end} className={linkClasses}>
              <Icon className="size-4.5 shrink-0" />
              {label}
            </NavLink>
          ))}
        </nav>
        {data?.roles && <RoleLinks roles={data.roles} />}
        {data?.jobs && <JobLinks jobs={data.jobs} />}
      </div>

      <AccountMenu />
    </div>
  );
}

function LinkList({ title, add, empty, children }) {
  return (
    <nav aria-label={title} className="mt-6">
      <div className="flex items-center justify-between pl-2.5 mb-1">
        <p className="text-[13.5px] font-medium text-side-muted">{title}</p>
        <Link
          to={add.to}
          aria-label={add.label}
          title={add.label}
          className={cn("flex items-center justify-center size-10 pointer-fine:size-7 rounded-md", SIDE_BUTTON)}
        >
          <Plus className="size-4" />
        </Link>
      </div>
      {React.Children.count(children) > 0 ? (
        <ul className="space-y-0.5">{children}</ul>
      ) : (
        <p className="px-2.5 text-[14px] text-side-muted">{empty}</p>
      )}
    </nav>
  );
}

// Until the menu shows, the name and badge can use its space.
const MENU_HIDDEN =
  "pointer-fine:not-group-hover/item:not-group-focus-within/item:not-group-has-aria-expanded/item:pr-2";

/** A link with its own menu. With a mouse the menu takes the place of the badge on hover. On touch screens both show. */
function ItemLink({ to, title, badge, menu }) {
  return (
    <li className="relative group/item">
      <NavLink to={to} title={title} className={(state) => cn(linkClasses(state), "pr-11 pointer-fine:pr-9", MENU_HIDDEN)}>
        <span className="truncate flex-1">{title}</span>
        {badge && (
          <span className="pointer-fine:group-hover/item:hidden pointer-fine:group-focus-within/item:hidden pointer-fine:group-has-aria-expanded/item:hidden">
            {badge}
          </span>
        )}
      </NavLink>
      <span className="absolute right-0.5 pointer-fine:right-1 top-1/2 -translate-y-1/2 pointer-fine:opacity-0 group-hover/item:opacity-100 focus-within:opacity-100 has-aria-expanded:opacity-100">
        <Menu
          width={190}
          trigger={(props) => (
            <IconButton {...props} icon={MoreHorizontal} label={`Actions for ${title}`} className={cn("size-10 pointer-fine:size-7", SIDE_BUTTON)} />
          )}
        >
          {menu}
        </Menu>
      </span>
    </li>
  );
}

function RoleLinks({ roles }) {
  return (
    <LinkList title="Roles" add={{ to: "/new", label: "New role" }} empty="Your roles will be listed here.">
      {roles.map((role) => (
        <ItemLink
          key={role.id}
          to={`/role/${role.id}`}
          title={role.title}
          badge={
            role.new_count > 0 && (
              <span title={`${role.new_count} to review`} className="tone-blue swipe px-1.5 text-[13px] font-bold tabular-nums">
                {role.new_count}
              </span>
            )
          }
          menu={<RoleMenuItems role={role} candidateCount={role.candidate_count} />}
        />
      ))}
    </LinkList>
  );
}

function JobLinks({ jobs }) {
  return (
    <LinkList title="Jobs" add={{ to: "/check", label: "Check a job" }} empty="Jobs you check will be listed here.">
      {jobs.map((job) => (
        <ItemLink
          key={job.id}
          to={`/job/${job.id}`}
          title={job.title}
          badge={
            job.score != null && (
              <span className={cn("swipe px-1.5 text-[13px] font-bold tabular-nums", tierFor(job.score).tone)}>{job.score}</span>
            )
          }
          menu={<JobMenuItems job={job} />}
        />
      ))}
    </LinkList>
  );
}

function AccountMenu() {
  const navigate = useNavigate();
  const signOut = useSignOut();
  const { change } = useAccountSwitch();
  const user = getUser();
  const hiring = getAccountType() === "recruiter";

  return (
    <div className="p-2 border-t border-side-line shrink-0">
      <Menu
        align="start"
        width={240}
        trigger={(props) => (
          <button
            {...props}
            type="button"
            className="w-full flex items-center gap-2.5 p-2 rounded-lg text-left hover:bg-side-hover"
          >
            <span className="tone-green flex items-center justify-center size-8 shrink-0 swipe text-[13px] font-bold">
              {initials(user?.name)}
            </span>
            <span className="flex-1 min-w-0 leading-tight">
              <span className="block font-semibold truncate">{user?.name}</span>
              <span className="block text-[13.5px] text-side-muted">{hiring ? "Hiring" : "Looking for a job"}</span>
            </span>
            <ChevronsUpDown className="size-4 text-side-muted" />
          </button>
        )}
      >
        <p className="px-2.5 pt-1 pb-1.5 text-[14px] text-faint truncate">{user?.email}</p>
        <MenuSeparator />
        <MenuItem icon={Repeat} onClick={() => change(hiring ? "seeker" : "recruiter")}>
          {hiring ? "Switch to job seeker" : "Switch to hiring"}
        </MenuItem>
        <MenuItem icon={Settings} onClick={() => navigate("/settings")}>
          Settings
        </MenuItem>
        <MenuItem icon={LogOut} onClick={signOut}>
          Sign out
        </MenuItem>
      </Menu>
    </div>
  );
}
