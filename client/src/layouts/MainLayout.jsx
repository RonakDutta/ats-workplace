import React, { useEffect } from "react";
import { Outlet, useLocation } from "react-router-dom";
import AppHeader from "../components/AppHeader";

export default function MainLayout() {
  const { pathname } = useLocation();

  // A new page starts at its top, like turning a sheet over.
  useEffect(() => {
    window.scrollTo(0, 0);
  }, [pathname]);

  return (
    <>
      <AppHeader />
      <Outlet />
    </>
  );
}
