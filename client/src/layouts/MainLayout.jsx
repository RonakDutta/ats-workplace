import React, { useCallback, useEffect, useState } from "react";
import { Link, Outlet, useLocation } from "react-router-dom";
import { Menu as MenuIcon, PanelLeftOpen, Search } from "lucide-react";
import Logo from "../components/Logo";
import { IconButton } from "../components/ui/Button";
import SearchDialog from "../features/shell/SearchDialog";
import Sidebar from "../features/shell/Sidebar";
import useSidebarData from "../features/shell/useSidebarData";
import useStored from "../hooks/useStored";
import { cn } from "../lib/cn";

/** The sidebar beside every page. On small screens it opens over the page instead. */
export default function MainLayout() {
  const { pathname } = useLocation();
  const data = useSidebarData();
  const [sidebar, setSidebar] = useStored("ats_sidebar", "open");
  // The path it was opened on, so going to another page closes it.
  const [drawerPath, setDrawerPath] = useState(null);
  const [searching, setSearching] = useState(false);
  const closeSearch = useCallback(() => setSearching(false), []);

  const docked = sidebar === "open";
  const drawerOpen = drawerPath === pathname;

  // A new page starts at its top, like turning a sheet over.
  useEffect(() => {
    window.scrollTo(0, 0);
  }, [pathname]);

  useEffect(() => {
    const onKeyDown = (event) => {
      if (event.key.toLowerCase() === "k" && (event.ctrlKey || event.metaKey)) {
        event.preventDefault();
        setSearching(true);
      }
      if (event.key === "Escape") setDrawerPath(null);
    };
    document.addEventListener("keydown", onKeyDown);
    return () => document.removeEventListener("keydown", onKeyDown);
  }, []);

  const openSearch = () => {
    setDrawerPath(null);
    setSearching(true);
  };

  return (
    <>
      {docked && (
        <div className="max-lg:hidden fixed inset-y-0 left-0 z-30 w-66 print:hidden">
          <Sidebar data={data} onSearch={openSearch} onHide={() => setSidebar("hidden")} />
        </div>
      )}
      {!docked && (
        <div className="max-lg:hidden fixed left-3 top-3 z-30 print:hidden">
          <IconButton icon={PanelLeftOpen} label="Show sidebar" onClick={() => setSidebar("open")} className="bg-sheet" />
        </div>
      )}

      {drawerOpen && (
        <div className="lg:hidden fixed inset-0 z-50 print:hidden">
          <div aria-hidden="true" className="absolute inset-0 bg-scrim" onClick={() => setDrawerPath(null)} />
          <div className="absolute inset-y-0 left-0 w-72 max-w-[85vw]">
            <Sidebar data={data} onSearch={openSearch} onHide={() => setDrawerPath(null)} />
          </div>
        </div>
      )}

      <div data-sidebar={sidebar} className={cn("group/app min-h-dvh print:pl-0", docked ? "lg:pl-66" : "lg:pl-10")}>
        <header className="lg:hidden on-side sticky top-0 z-30 flex items-center gap-1 h-13 px-2 bg-side text-side-ink print:hidden">
          <TopButton icon={MenuIcon} label="Open menu" onClick={() => setDrawerPath(pathname)} />
          <Link to="/" aria-label="ATS Workplace, home" className="flex-1">
            <Logo />
          </Link>
          <TopButton icon={Search} label="Search" onClick={openSearch} />
        </header>
        <Outlet />
      </div>

      <SearchDialog open={searching} onClose={closeSearch} data={data} />
    </>
  );
}

function TopButton(props) {
  return <IconButton className="size-10 text-side-ink hover:bg-side-hover hover:text-side-ink" {...props} />;
}
