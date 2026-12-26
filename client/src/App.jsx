import React from "react";
import { BrowserRouter, Link, Navigate, Outlet, Route, Routes } from "react-router-dom";
import { Toaster } from "react-hot-toast";
import MainLayout from "./layouts/MainLayout";
import AuthPage from "./pages/AuthPage";
import CandidatePage from "./pages/CandidatePage";
import CandidatesPage from "./pages/CandidatesPage";
import CheckJobPage from "./pages/CheckJobPage";
import ComparePage from "./pages/ComparePage";
import HomePage from "./pages/HomePage";
import InsightsPage from "./pages/InsightsPage";
import JobPage from "./pages/JobPage";
import MyJobsPage from "./pages/MyJobsPage";
import ResumesPage from "./pages/ResumesPage";
import NewRolePage from "./pages/NewRolePage";
import RolePage from "./pages/RolePage";
import SettingsPage from "./pages/SettingsPage";
import { ConfirmProvider } from "./components/ui/ConfirmProvider";
import { Page, PageHeader } from "./components/Page";
import { getAccountType, getToken } from "./lib/session";

const TOAST_STYLE = {
  background: "var(--ink)",
  color: "var(--sheet)",
  borderRadius: "10px",
  fontSize: "15px",
  maxWidth: "min(420px, calc(100vw - 24px))",
};

function SignedIn() {
  return getToken() ? <Outlet /> : <Navigate to="/auth" replace />;
}

/** Pages for one kind of account. Anyone else is taken to their own home page. */
function Only({ type }) {
  return getAccountType() === type ? <Outlet /> : <Navigate to="/" replace />;
}

function Home() {
  return getAccountType() === "seeker" ? <MyJobsPage /> : <HomePage />;
}

function NotFoundPage() {
  return (
    <Page>
      <PageHeader title="Page not found" intro="The link may be old, or what it pointed to was deleted." />
      <Link to="/" className="link">
        Go to the home page
      </Link>
    </Page>
  );
}

export default function App() {
  return (
    <BrowserRouter>
      <ConfirmProvider>
        <Toaster
          position="top-center"
          toastOptions={{ duration: 4000, style: TOAST_STYLE }}
          containerClassName="print:hidden"
          containerStyle={{ top: "max(12px, env(safe-area-inset-top, 0px))" }}
        />
        <Routes>
          <Route path="/auth" element={<AuthPage />} />
          <Route element={<SignedIn />}>
            <Route element={<MainLayout />}>
              <Route index element={<Home />} />
              <Route element={<Only type="recruiter" />}>
                <Route path="new" element={<NewRolePage />} />
                <Route path="role/:roleId" element={<RolePage />} />
                <Route path="role/:roleId/compare" element={<ComparePage />} />
                <Route path="role/:roleId/candidate/:candidateId" element={<CandidatePage />} />
                <Route path="candidates" element={<CandidatesPage />} />
                <Route path="insights" element={<InsightsPage />} />
                <Route path="metrics" element={<Navigate to="/insights" replace />} />
              </Route>
              <Route element={<Only type="seeker" />}>
                <Route path="check" element={<CheckJobPage />} />
                <Route path="job/:jobId" element={<JobPage />} />
                <Route path="resumes" element={<ResumesPage />} />
              </Route>
              <Route path="settings" element={<SettingsPage />} />
              <Route path="*" element={<NotFoundPage />} />
            </Route>
          </Route>
        </Routes>
      </ConfirmProvider>
    </BrowserRouter>
  );
}
