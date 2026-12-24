import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import Logo from "../components/Logo";
import Score from "../components/Score";
import { Sheet } from "../components/Sheet";
import Button from "../components/ui/Button";
import { Field, Input, SecretInput } from "../components/ui/Field";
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
          <div className="w-full max-w-sm mx-auto">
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
        ? await signupUser(form.name, form.email, form.password)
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
      <h1 className="text-[36px] leading-[1.15] font-semibold tracking-[-0.015em]">
        {isSignup ? "Create your account" : "Find the right people in the pile"}
      </h1>
      <p className="mt-3 text-[17px] text-muted">
        {isSignup
          ? "Then add a role and a few resumes to see your first ranking."
          : "Score resumes against a job description and see the evidence behind every match."}
      </p>

      <form onSubmit={handleSubmit} noValidate className="mt-8 space-y-5">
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
    <Sheet className="w-full max-w-xl">
      <div className="flex items-start justify-between gap-6 pb-7">
        <div>
          <p className="text-[15px] text-faint">Example report</p>
          <h2 className="mt-1 text-[30px] font-semibold leading-tight">Priya Sharma</h2>
          <p className="text-muted">For Senior Frontend Engineer</p>
        </div>
        <Score score={88} large />
      </div>
      <p className="prose-doc border-t border-line py-6">
        A strong fit. Seven years of frontend work, with a dashboard rebuild that maps closely to this role. Ask about
        GraphQL, which the resume does not mention.
      </p>
      <div className="border-t border-line pt-6">
        <Evidence skills={SAMPLE_EVIDENCE.map(({ skill }) => skill)} evidence={SAMPLE_EVIDENCE} />
      </div>
    </Sheet>
  );
}
