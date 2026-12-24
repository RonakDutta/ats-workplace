import React from "react";
import { BrowserRouter, Link, Navigate, Outlet, Route, Routes } from "react-router-dom";
import { Toaster } from "react-hot-toast";
import MainLayout from "./layouts/MainLayout";
import AuthPage from "./pages/AuthPage";
import CandidatePage from "./pages/CandidatePage";
import CandidatesPage from "./pages/CandidatesPage";
import ComparePage from "./pages/ComparePage";
import HomePage from "./pages/HomePage";
import InsightsPage from "./pages/InsightsPage";
import NewRolePage from "./pages/NewRolePage";
import RolePage from "./pages/RolePage";
import SettingsPage from "./pages/SettingsPage";
import { ConfirmProvider } from "./components/ui/ConfirmProvider";
import { Page, Sheet, SheetHeader } from "./components/Sheet";
import { getToken } from "./lib/session";

const TOAST_STYLE = {
  background: "var(--ink)",
  color: "var(--sheet)",
  borderRadius: "4px",
  fontSize: "15px",
  maxWidth: "420px",
};

function SignedIn() {
  return getToken() ? <Outlet /> : <Navigate to="/auth" replace />;
}

function NotFoundPage() {
  return (
    <Page>
      <Sheet>
        <SheetHeader title="Page not found" intro="The link may be old, or the role was deleted." />
        <Link to="/" className="link">
          Go to the home page
        </Link>
      </Sheet>
    </Page>
  );
}

export default function App() {
  return (
    <BrowserRouter>
      <ConfirmProvider>
        <Toaster position="bottom-center" toastOptions={{ duration: 4000, style: TOAST_STYLE }} />
        <Routes>
          <Route path="/auth" element={<AuthPage />} />
          <Route element={<SignedIn />}>
            <Route element={<MainLayout />}>
              <Route index element={<HomePage />} />
              <Route path="new" element={<NewRolePage />} />
              <Route path="role/:roleId" element={<RolePage />} />
              <Route path="role/:roleId/compare" element={<ComparePage />} />
              <Route path="role/:roleId/candidate/:candidateId" element={<CandidatePage />} />
              <Route path="candidates" element={<CandidatesPage />} />
              <Route path="insights" element={<InsightsPage />} />
              <Route path="metrics" element={<Navigate to="/insights" replace />} />
              <Route path="settings" element={<SettingsPage />} />
              <Route path="*" element={<NotFoundPage />} />
            </Route>
          </Route>
        </Routes>
      </ConfirmProvider>
    </BrowserRouter>
  );
}
