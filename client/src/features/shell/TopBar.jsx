import React from "react";
import { Link, useNavigate } from "react-router-dom";
import { LogOut, Menu as MenuIcon, Moon, Search, Settings, Sun } from "lucide-react";
import Logo from "../../components/Logo";
import { IconButton } from "../../components/ui/Button";
import Menu, { MenuItem, MenuSeparator } from "../../components/ui/Menu";
import useSignOut from "../../hooks/useSignOut";
import { getUser, initials } from "../../lib/session";
import { useTheme } from "../../lib/theme";

/** Search, theme and account. On small screens also the button that opens the sidebar. */
export default function TopBar({ menuRef, menuOpen, onMenu, onSearch }) {
  const { dark, setTheme } = useTheme();

  return (
    <header className="sticky top-0 z-30 bg-canvas/90 backdrop-blur-sm border-b border-line pt-[env(safe-area-inset-top,0px)] print:hidden">
      <div className="flex items-center gap-1 h-14 px-2 sm:px-4 lg:px-8">
        <span className="lg:hidden">
          <IconButton ref={menuRef} icon={MenuIcon} label="Open menu" aria-expanded={menuOpen} onClick={onMenu} />
        </span>
        <Link to="/" aria-label="ATS Workplace, home" className="lg:hidden min-w-0 rounded-md">
          <Logo />
        </Link>
        <button
          type="button"
          onClick={onSearch}
          className="max-lg:hidden flex items-center gap-2.5 w-80 h-9 px-3 rounded-lg border border-line-strong bg-sheet text-faint hover:border-faint"
        >
          <Search className="size-4" />
          Search
          <kbd className="ml-auto font-sans text-[12px]">Ctrl K</kbd>
        </button>
        <span className="flex-1" />
        <span className="lg:hidden">
          <IconButton icon={Search} label="Search" onClick={onSearch} />
        </span>
        <IconButton icon={dark ? Sun : Moon} label={dark ? "Use light mode" : "Use dark mode"} onClick={() => setTheme(dark ? "light" : "dark")} />
        <AccountMenu />
      </div>
    </header>
  );
}

function AccountMenu() {
  const navigate = useNavigate();
  const signOut = useSignOut();
  const user = getUser();

  return (
    <Menu
      width={232}
      trigger={(props) => (
        <button
          {...props}
          type="button"
          aria-label={`Account of ${user?.name}`}
          className="ml-1 flex items-center justify-center size-10 pointer-fine:size-8 shrink-0 rounded-full bg-accent-soft text-accent text-[12.5px] font-semibold"
        >
          {initials(user?.name)}
        </button>
      )}
    >
      <div className="px-2.5 pt-1.5 pb-1">
        <p className="font-medium truncate">{user?.name}</p>
        <p className="text-[13px] text-faint truncate">{user?.email}</p>
      </div>
      <MenuSeparator />
      <MenuItem icon={Settings} onClick={() => navigate("/settings")}>
        Settings
      </MenuItem>
      <MenuItem icon={LogOut} onClick={signOut}>
        Sign out
      </MenuItem>
    </Menu>
  );
}
