import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import Card from "../components/Card";
import Logo from "../components/Logo";
import ScoreRing from "../components/ScoreRing";
import Button from "../components/ui/Button";
import { Field, Input, SecretInput } from "../components/ui/Field";
import AccountTypePicker from "../features/account/AccountTypePicker";
import Evidence from "../features/candidates/Evidence";
import usePageTitle from "../hooks/usePageTitle";
import { setSession } from "../lib/session";
import { errorMessage, loginUser, signupUser } from "../services/api";

const MIN_PASSWORD = 6;

export default function AuthPage() {
  return (
    <div className="min-h-dvh grid lg:grid-cols-[minmax(0,1fr)_minmax(0,1.1fr)]">
      <div className="flex flex-col bg-sheet px-6 sm:px-12 py-7">
        <Logo />
        <main className="flex-1 flex items-center py-12">
          <div className="w-full max-w-md mx-auto">
            <AuthForm />
          </div>
        </main>
      </div>
      <aside aria-label="Example report" className="hidden lg:flex items-center justify-center p-12 overflow-hidden">
        <SampleReport />
      </aside>
    </div>
  );
}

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
      <h1 className="text-[36px] leading-[1.15] font-semibold tracking-[-0.02em]">
        {isSignup ? "Create your account" : "See how well a resume fits the job"}
      </h1>
      <p className="mt-3 text-[17px] text-muted">
        {isSignup
          ? "Pick what you are here for. You can switch later in settings."
          : "Check your own before you apply, or rank everyone who applied to you."}
      </p>

      <form onSubmit={handleSubmit} noValidate className="mt-8 space-y-5">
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

const SAMPLE_EVIDENCE = [
  { skill: "React", quote: "Rebuilt the reporting dashboard in React, cutting load time by 40%" },
  { skill: "TypeScript", quote: "Moved 200 components to TypeScript without pausing releases" },
  { skill: "Accessibility", quote: "Led the accessibility review that reached WCAG AA" },
];

/** A made-up report, built from the same parts as a real one. */
function SampleReport() {
  return (
    <div className="w-full max-w-xl space-y-5">
      <Card>
        <div className="flex items-center gap-7">
          <ScoreRing score={88} large />
          <div>
            <p className="text-[15px] text-faint">Example: Frontend Engineer</p>
            <p className="mt-0.5 text-[24px] font-bold tracking-tight text-accent">Strong match</p>
            <p className="mt-1.5 text-muted">Seven years of frontend work that maps closely to this job.</p>
          </div>
        </div>
      </Card>
      <Card title="What the resume shows">
        <Evidence skills={SAMPLE_EVIDENCE.map(({ skill }) => skill)} evidence={SAMPLE_EVIDENCE} />
      </Card>
    </div>
  );
}
