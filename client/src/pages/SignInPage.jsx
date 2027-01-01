import React, { useState } from "react";
import { Link, useNavigate, useSearchParams } from "react-router-dom";
import Logo from "../components/Logo";
import Button from "../components/ui/Button";
import { Field, Input, SecretInput } from "../components/ui/Field";
import AccountTypePicker from "../features/account/AccountTypePicker";
import MatchScene from "../features/landing/MatchScene";
import ThemeButton from "../features/shell/ThemeButton";
import usePageTitle from "../hooks/usePageTitle";
import { setSession } from "../lib/session";
import { errorMessage, loginUser, signupUser } from "../services/api";

const MIN_PASSWORD = 6;

/** Signing in, or up with `isSignup`. The form has the page to itself on a phone. */
export default function SignInPage({ isSignup = false }) {
  return (
    <div className="relative isolate min-h-dvh grid lg:grid-cols-[minmax(0,1fr)_minmax(0,1.15fr)]">
      <div aria-hidden="true" className="skyline lg:hidden absolute inset-x-0 top-0 h-120 -z-10" />
      <div className="flex flex-col px-5 sm:px-10 pt-[env(safe-area-inset-top,0px)] pb-[max(1.5rem,env(safe-area-inset-bottom,0px))] lg:bg-sheet">
        <header className="flex items-center justify-between h-18 shrink-0">
          <Link to="/" aria-label="ATS Workplace, home" className="flex items-center h-10 rounded-md">
            <Logo />
          </Link>
          <ThemeButton />
        </header>
        <main className="flex flex-1 items-start lg:items-center justify-center pt-8 pb-10 lg:pt-0">
          <div className="rise w-full max-w-[25rem]">
            <AuthForm isSignup={isSignup} />
          </div>
        </main>
      </div>
      <aside className="max-lg:hidden sticky top-0 isolate flex flex-col items-center justify-center gap-10 h-dvh px-12 overflow-hidden border-l border-line">
        <div aria-hidden="true" className="skyline absolute inset-0 -z-10" />
        <MatchScene className="max-w-[34rem]" />
        <p className="max-w-[24ch] text-center text-[26px] leading-tight font-bold tracking-[-0.03em]">Every score comes with the line that proves it.</p>
      </aside>
    </div>
  );
}

function AuthForm({ isSignup }) {
  const [params] = useSearchParams();
  const navigate = useNavigate();
  const [accountType, setAccountType] = useState(params.get("for") === "hiring" ? "recruiter" : "seeker");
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
      <h1 className="text-[32px] leading-tight font-bold tracking-[-0.035em]">
        {isSignup ? "Create your account" : "Welcome back"}
      </h1>
      <p className="mt-2 text-[15px] text-muted">
        {isSignup
          ? "Pick what you are here for. You can switch any time."
          : "Sign in to pick up where you left off."}
      </p>

      <form onSubmit={handleSubmit} noValidate className="mt-8 space-y-4">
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
        <Link to={isSignup ? "/signin" : "/signup"} className="link">
          {isSignup ? "Sign in" : "Create an account"}
        </Link>
      </p>
    </>
  );
}
