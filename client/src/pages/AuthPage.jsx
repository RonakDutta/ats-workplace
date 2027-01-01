import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import Logo from "../components/Logo";
import Badge from "../components/ui/Badge";
import Button from "../components/ui/Button";
import { Field, Input, SecretInput } from "../components/ui/Field";
import AccountTypePicker from "../features/account/AccountTypePicker";
import ReportSummary from "../features/report/ReportSummary";
import SkillsTable from "../features/report/SkillsTable";
import usePageTitle from "../hooks/usePageTitle";
import { setSession } from "../lib/session";
import { errorMessage, loginUser, signupUser } from "../services/api";

const MIN_PASSWORD = 6;

export default function AuthPage() {
  return (
    <div className="min-h-dvh grid lg:grid-cols-[minmax(0,1fr)_minmax(0,1.2fr)]">
      <div className="flex flex-col px-5 sm:px-10 pt-[max(1.5rem,env(safe-area-inset-top,0px))] pb-[max(1.5rem,env(safe-area-inset-bottom,0px))] bg-sheet lg:border-r border-line">
        <Logo />
        <main className="flex-1 flex items-start lg:items-center pt-10 pb-6">
          <div className="w-full max-w-sm mx-auto">
            <AuthForm />
          </div>
        </main>
      </div>
      <aside aria-label="Example report" className="hidden lg:flex sticky top-0 h-dvh items-center-safe justify-center p-10 overflow-hidden">
        <div inert className="@container w-full max-w-2xl space-y-4">
          <p className="text-muted">What you get, with a made-up resume:</p>
          <ReportSummary report={SAMPLE} label="Strong match" badge={<Badge tone="tone-good">17 better than before</Badge>} />
          <SkillsTable report={SAMPLE} />
        </div>
      </aside>
    </div>
  );
}

const SAMPLE = {
  score: 84,
  ai_summary: "Most of what the job asks for is on the resume, with a line that proves it. GraphQL is the one gap to close.",
  matched_skills: ["React", "TypeScript", "Jest"],
  missing_skills: ["GraphQL"],
  matched_preferred: ["Accessibility"],
  missing_preferred: [],
  breakdown: { keyword_score: 86, semantic_score: 82, keyword_weight: 0.5 },
  evidence: [
    { skill: "React", quote: "Rebuilt the reporting dashboard in React, cutting load time by 40%" },
    { skill: "TypeScript", quote: "Moved 200 components to TypeScript without pausing releases" },
    { skill: "Jest", quote: "Set up Jest tests that run on every change" },
    { skill: "Accessibility", quote: "Led the accessibility review that reached WCAG AA" },
  ],
};

function AuthForm() {
  const navigate = useNavigate();
  const [isSignup, setIsSignup] = useState(false);
  const [accountType, setAccountType] = useState("seeker");
  const [form, setForm] = useState({ name: "", email: "", password: "" });
  const [errors, setErrors] = useState({});
  const [submitting, setSubmitting] = useState(false);
  usePageTitle(isSignup ? "Create an account" : "Sign in");

  const fieldProps = (name) => ({
    id: name,
    name,
    value: form[name],
    invalid: Boolean(errors[name]),
    onChange: (event) => {
      setForm({ ...form, [name]: event.target.value });
      setErrors({});
    },
  });

  const validate = () => {
    const found = {};
    if (isSignup && !form.name.trim()) found.name = "Enter your name.";
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email.trim())) found.email = "Enter a valid email address.";
    if (!form.password) found.password = "Enter your password.";
    else if (isSignup && form.password.length < MIN_PASSWORD) {
      found.password = `Use at least ${MIN_PASSWORD} characters.`;
    }
    setErrors(found);
    return Object.keys(found).length === 0;
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    if (!validate()) return;

    setSubmitting(true);
    try {
      const { token, user } = isSignup
        ? await signupUser(form.name, form.email, form.password, accountType)
        : await loginUser(form.email, form.password);
      setSession(token, user);
      navigate("/");
    } catch (error) {
      setErrors({ form: errorMessage(error) });
      setSubmitting(false);
    }
  };

  return (
    <>
      <h1 className="text-[24px] leading-tight font-semibold tracking-[-0.02em]">
        {isSignup ? "Create your account" : "Sign in"}
      </h1>
      <p className="mt-1.5 text-muted">
        {isSignup
          ? "Pick what you are here for. You can switch any time."
          : "Score your resume against any job, or rank everyone who applied to yours."}
      </p>

      <form onSubmit={handleSubmit} noValidate className="mt-6 space-y-4">
        {isSignup && <AccountTypePicker value={accountType} onChange={setAccountType} disabled={submitting} />}
        {isSignup && (
          <Field label="Name" htmlFor="name" error={errors.name}>
            <Input autoComplete="name" {...fieldProps("name")} />
          </Field>
        )}
        <Field label="Email" htmlFor="email" error={errors.email}>
          <Input type="email" autoComplete="email" {...fieldProps("email")} />
        </Field>
        <Field
          label="Password"
          htmlFor="password"
          error={errors.password}
          hint={isSignup ? `At least ${MIN_PASSWORD} characters` : undefined}
        >
          <SecretInput
            what="password"
            autoComplete={isSignup ? "new-password" : "current-password"}
            {...fieldProps("password")}
          />
        </Field>

        {errors.form && (
          <p role="alert" className="text-danger">
            {errors.form}
          </p>
        )}

        <Button type="submit" variant="primary" loading={submitting} className="w-full">
          {submitting ? "One moment" : isSignup ? "Create account" : "Sign in"}
        </Button>
      </form>

      <p className="mt-6 text-muted">
        {isSignup ? "Already have an account?" : "New here?"}{" "}
        <button
          type="button"
          className="link"
          onClick={() => {
            setIsSignup(!isSignup);
            setErrors({});
          }}
        >
          {isSignup ? "Sign in" : "Create an account"}
        </button>
      </p>
    </>
  );
}
