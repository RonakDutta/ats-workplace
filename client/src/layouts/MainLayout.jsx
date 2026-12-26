import React, { useCallback, useEffect, useRef, useState } from "react";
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
  const [dragOffset, setDragOffset] = useState(0);
  const menuButtonRef = useRef(null);
  const drawerRef = useRef(null);
  const swipeStartRef = useRef(null);
  const closeSearch = useCallback(() => setSearching(false), []);

  const docked = sidebar === "open";
  const drawerOpen = drawerPath === pathname;

  const closeDrawer = useCallback(() => {
    setDragOffset(0);
    swipeStartRef.current = null;
    setDrawerPath(null);
  }, []);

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
      if (event.key === "Escape" && !document.querySelector('[role="menu"], [aria-modal="true"]:not([data-drawer])')) {
        closeDrawer();
      }
    };
    document.addEventListener("keydown", onKeyDown);
    return () => document.removeEventListener("keydown", onKeyDown);
  }, [closeDrawer]);

  // Lock page scroll and move focus into the mobile drawer while it is open.
  useEffect(() => {
    if (!drawerOpen) return undefined;
    const { overflow } = document.body.style;
    document.body.style.overflow = "hidden";
    const opener = menuButtonRef.current;

    const frame = requestAnimationFrame(() => {
      const focusable = drawerRef.current?.querySelector('button, [href], input, [tabindex="0"]');
      (focusable ?? drawerRef.current)?.focus();
    });

    const onKeyDown = (event) => {
      if (event.key !== "Tab" || !drawerRef.current) return;
      if (document.querySelector('[role="menu"], [aria-modal="true"]:not([data-drawer])')) return;
      const items = drawerRef.current.querySelectorAll(
        'button:not([disabled]), [href], input:not([disabled]), select, textarea, [tabindex]:not([tabindex="-1"])',
      );
      if (items.length === 0) return;
      const first = items[0];
      const last = items[items.length - 1];
      if (event.shiftKey && document.activeElement === first) {
        event.preventDefault();
        last.focus();
      } else if (!event.shiftKey && document.activeElement === last) {
        event.preventDefault();
        first.focus();
      }
    };

    document.addEventListener("keydown", onKeyDown);
    return () => {
      cancelAnimationFrame(frame);
      document.removeEventListener("keydown", onKeyDown);
      document.body.style.overflow = overflow;
      if (opener instanceof HTMLElement) opener.focus();
    };
  }, [drawerOpen]);

  const handleTouchStart = (event) => {
    const touch = event.touches[0];
    swipeStartRef.current = { x: touch.clientX, y: touch.clientY, locking: null };
  };

  const handleTouchMove = (event) => {
    const start = swipeStartRef.current;
    if (!start) return;
    const touch = event.touches[0];
    const dx = touch.clientX - start.x;
    const dy = touch.clientY - start.y;
    if (start.locking === null && (Math.abs(dx) > 8 || Math.abs(dy) > 8)) {
      start.locking = Math.abs(dx) > Math.abs(dy) ? "x" : "y";
    }
    if (start.locking === "x" && dx < 0) {
      setDragOffset(dx);
    }
  };

  const handleTouchEnd = () => {
    if (dragOffset < -72) closeDrawer();
    else setDragOffset(0);
    swipeStartRef.current = null;
  };

  const openSearch = () => {
    closeDrawer();
    setSearching(true);
  };

  return (
    <>
      {docked && (
        <div className="max-lg:hidden fixed inset-y-0 left-0 z-30 w-72 print:hidden">
          <Sidebar data={data} onSearch={openSearch} onHide={() => setSidebar("hidden")} />
        </div>
      )}
      {!docked && (
        <div className="max-lg:hidden fixed left-3 top-3 z-30 print:hidden">
          <IconButton icon={PanelLeftOpen} label="Show sidebar" onClick={() => setSidebar("open")} className="bg-sheet" />
        </div>
      )}

      {drawerOpen && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label="Navigation menu"
          data-drawer
          className="lg:hidden fixed inset-0 z-50 print:hidden"
        >
          <div
            aria-hidden="true"
            className="scrim-in absolute inset-0 bg-scrim"
            style={dragOffset < 0 ? { opacity: Math.max(0.15, 1 + dragOffset / 280) } : undefined}
            onClick={closeDrawer}
          />
          <div
            ref={drawerRef}
            tabIndex={-1}
            onTouchStart={handleTouchStart}
            onTouchMove={handleTouchMove}
            onTouchEnd={handleTouchEnd}
            onTouchCancel={handleTouchEnd}
            style={dragOffset < 0 ? { transform: `translateX(${dragOffset}px)` } : undefined}
            className={cn(
              "drawer-in absolute inset-y-0 left-0 w-76 max-w-[85vw] shadow-float focus:outline-none",
              dragOffset === 0 && "transition-transform duration-150",
            )}
          >
            <Sidebar data={data} onSearch={openSearch} onHide={closeDrawer} inDrawer />
          </div>
        </div>
      )}

      <div
        data-sidebar={sidebar}
        inert={drawerOpen || undefined}
        className={cn("group/app min-h-dvh print:pl-0", docked ? "lg:pl-72" : "lg:pl-10")}
      >
        <header className="lg:hidden on-side sticky top-0 z-30 flex items-center gap-1 min-h-14 pt-[env(safe-area-inset-top,0px)] pl-[max(0.375rem,env(safe-area-inset-left,0px))] pr-[max(0.375rem,env(safe-area-inset-right,0px))] bg-side text-side-ink border-b border-side-line print:hidden">
          <TopButton ref={menuButtonRef} icon={MenuIcon} label="Open menu" aria-expanded={drawerOpen} onClick={() => setDrawerPath(pathname)} />
          <Link to="/" aria-label="ATS Workplace, home" className="flex-1 min-w-0 flex items-center h-11 px-1 rounded-lg">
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

const TopButton = React.forwardRef(function TopButton(props, ref) {
  return <IconButton ref={ref} className="size-11 text-side-ink hover:bg-side-hover hover:text-side-ink" {...props} />;
});
