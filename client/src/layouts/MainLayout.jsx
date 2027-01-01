import React, { useCallback, useEffect, useRef, useState } from "react";
import { Outlet, useLocation } from "react-router-dom";
import SearchDialog from "../features/shell/SearchDialog";
import Sidebar from "../features/shell/Sidebar";
import TopBar from "../features/shell/TopBar";

/** The sidebar and top bar around every page. On small screens the sidebar opens over the page. */
export default function MainLayout() {
  const { pathname } = useLocation();
  // The path it was opened on, so going to another page closes it.
  const [drawerPath, setDrawerPath] = useState(null);
  const [searching, setSearching] = useState(false);
  const menuRef = useRef(null);

  const drawerOpen = drawerPath === pathname;
  const closeDrawer = useCallback(() => setDrawerPath(null), []);
  const closeSearch = useCallback(() => setSearching(false), []);

  useEffect(() => {
    window.scrollTo(0, 0);
  }, [pathname]);

  useEffect(() => {
    const onKeyDown = (event) => {
      if (event.key.toLowerCase() === "k" && (event.ctrlKey || event.metaKey)) {
        event.preventDefault();
        setDrawerPath(null);
        setSearching(true);
      }
    };
    document.addEventListener("keydown", onKeyDown);
    return () => document.removeEventListener("keydown", onKeyDown);
  }, []);

  return (
    <>
      <div className="max-lg:hidden fixed inset-y-0 left-0 z-30 w-60 print:hidden">
        <Sidebar />
      </div>
      {drawerOpen && <Drawer onClose={closeDrawer} openerRef={menuRef} />}

      <div inert={drawerOpen || undefined} className="min-h-dvh lg:pl-60 print:pl-0">
        <TopBar menuRef={menuRef} menuOpen={drawerOpen} onMenu={() => setDrawerPath(pathname)} onSearch={() => setSearching(true)} />
        <Outlet />
      </div>

      <SearchDialog open={searching} onClose={closeSearch} />
    </>
  );
}

/** The page behind it is inert, so focus stays in here until it closes. */
function Drawer({ onClose, openerRef }) {
  const panelRef = useRef(null);

  useEffect(() => {
    const { overflow } = document.body.style;
    const opener = openerRef.current;
    document.body.style.overflow = "hidden";
    panelRef.current.focus();

    const onKeyDown = (event) => event.key === "Escape" && onClose();
    document.addEventListener("keydown", onKeyDown);
    // Turning a tablet can make room for the real sidebar.
    const wide = window.matchMedia("(width >= 64rem)");
    wide.addEventListener("change", onClose);
    return () => {
      document.body.style.overflow = overflow;
      document.removeEventListener("keydown", onKeyDown);
      wide.removeEventListener("change", onClose);
      requestAnimationFrame(() => opener?.focus());
    };
  }, [onClose, openerRef]);

  return (
    <div role="dialog" aria-modal="true" aria-label="Menu" className="lg:hidden fixed inset-0 z-50 print:hidden">
      <div aria-hidden="true" className="scrim-in absolute inset-0 bg-scrim" onClick={onClose} />
      <div ref={panelRef} tabIndex={-1} className="drawer-in absolute inset-y-0 left-0 w-72 max-w-[85vw] shadow-float focus:outline-none">
        <Sidebar />
      </div>
    </div>
  );
}
