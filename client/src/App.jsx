import React from "react";
import { BrowserRouter, Link, Navigate, Outlet, Route, Routes, generatePath, useLocation, useParams } from "react-router-dom";
import { Toaster } from "react-hot-toast";
import MainLayout from "./layouts/MainLayout";
import LandingPage from "./pages/LandingPage";
import SettingsPage from "./pages/SettingsPage";
import SignInPage from "./pages/SignInPage";
import CandidatePage from "./pages/hiring/CandidatePage";
import CandidatesPage from "./pages/hiring/CandidatesPage";
import ComparePage from "./pages/hiring/ComparePage";
import HiringOverviewPage from "./pages/hiring/OverviewPage";
import NewRolePage from "./pages/hiring/NewRolePage";
import RolePage from "./pages/hiring/RolePage";
import RolesPage from "./pages/hiring/RolesPage";
import PersonalOverviewPage from "./pages/personal/OverviewPage";
import ReportPage from "./pages/personal/ReportPage";
import ResumePage from "./pages/personal/ResumePage";
import ResumesPage from "./pages/personal/ResumesPage";
import ScorePage from "./pages/personal/ScorePage";
import ScoresPage from "./pages/personal/ScoresPage";
import { ConfirmProvider } from "./components/ui/ConfirmProvider";
import { Page, PageHeader } from "./components/Page";
import { getAccountType, getToken } from "./lib/session";

const TOAST_STYLE = {
  background: "var(--ink)",
  color: "var(--sheet)",
  borderRadius: "10px",
  fontSize: "14px",
  maxWidth: "min(420px, calc(100vw - 24px))",
};

/** The app itself. Without a session the first page is the landing page, and any other asks to sign in. */
function SignedIn() {
  const { pathname } = useLocation();
  if (getToken()) return <Outlet />;
  return pathname === "/" ? <LandingPage /> : <Navigate to="/signin" replace />;
}

/** Signing in and up, for anyone who has not yet. */
function SignedOut() {
  return getToken() ? <Navigate to="/" replace /> : <Outlet />;
}

/** Pages for one kind of account. Anyone else is taken to their own home page. */
function Only({ type }) {
  return getAccountType() === type ? <Outlet /> : <Navigate to="/" replace />;
}

function Home() {
  return getAccountType() === "seeker" ? <PersonalOverviewPage /> : <HiringOverviewPage />;
}

/** Keeps links and bookmarks from before the pages were renamed working. */
function Moved({ to }) {
  const params = useParams();
  const { search } = useLocation();
  return <Navigate to={generatePath(to, params) + search} replace />;
}

function NotFoundPage() {
  return (
    <Page>
      <PageHeader title="Page not found" intro="The link may be old, or what it pointed to was deleted." />
      <Link to="/" className="link">
        Go to the overview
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
          <Route element={<SignedOut />}>
            <Route path="signin" element={<SignInPage key="signin" />} />
            <Route path="signup" element={<SignInPage key="signup" isSignup />} />
            <Route path="auth" element={<Moved to="/signin" />} />
          </Route>
          <Route element={<SignedIn />}>
            <Route element={<MainLayout />}>
              <Route index element={<Home />} />
              <Route element={<Only type="seeker" />}>
                <Route path="score" element={<ScorePage />} />
                <Route path="scores" element={<ScoresPage />} />
                <Route path="scores/:jobId" element={<ReportPage />} />
                <Route path="resumes" element={<ResumesPage />} />
                <Route path="resumes/:resumeId" element={<ResumePage />} />
                <Route path="check" element={<Moved to="/score" />} />
                <Route path="job/:jobId" element={<Moved to="/scores/:jobId" />} />
              </Route>
              <Route element={<Only type="recruiter" />}>
                <Route path="roles" element={<RolesPage />} />
                <Route path="roles/new" element={<NewRolePage />} />
                <Route path="roles/:roleId" element={<RolePage />} />
                <Route path="roles/:roleId/compare" element={<ComparePage />} />
                <Route path="roles/:roleId/candidates/:candidateId" element={<CandidatePage />} />
                <Route path="candidates" element={<CandidatesPage />} />
                <Route path="new" element={<Moved to="/roles/new" />} />
                <Route path="role/:roleId" element={<Moved to="/roles/:roleId" />} />
                <Route path="role/:roleId/compare" element={<Moved to="/roles/:roleId/compare" />} />
                <Route path="role/:roleId/candidate/:candidateId" element={<Moved to="/roles/:roleId/candidates/:candidateId" />} />
              </Route>
              <Route path="insights" element={<Navigate to="/" replace />} />
              <Route path="metrics" element={<Navigate to="/" replace />} />
              <Route path="settings" element={<SettingsPage />} />
              <Route path="*" element={<NotFoundPage />} />
            </Route>
          </Route>
        </Routes>
      </ConfirmProvider>
    </BrowserRouter>
  );
}
