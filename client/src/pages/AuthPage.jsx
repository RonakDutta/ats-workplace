import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import Highlight from "../components/Highlight";
import Logo from "../components/Logo";
import Score from "../components/Score";
import Button from "../components/ui/Button";
import { Field, Input, SecretInput } from "../components/ui/Field";
import AccountTypePicker from "../features/account/AccountTypePicker";
import usePageTitle from "../hooks/usePageTitle";
import { setSession } from "../lib/session";
import { errorMessage, loginUser, signupUser } from "../services/api";

const MIN_PASSWORD = 6;

export default function AuthPage() {
  return (
    <div data-dark-edge className="min-h-dvh grid lg:grid-cols-[minmax(0,1fr)_minmax(0,1.15fr)]">
      <div className="flex flex-col px-5 sm:px-12 py-6 sm:py-7 pt-[max(1.5rem,env(safe-area-inset-top,0px))] pb-[max(1.5rem,env(safe-area-inset-bottom,0px))]">
        <Logo />
        <main className="flex-1 flex items-start lg:items-center pt-7 pb-6 sm:py-12">
          <div className="w-full max-w-md mx-auto">
            <AuthForm />
          </div>
        </main>
      </div>
      <aside aria-label="Example report" className="hidden lg:flex items-center justify-center p-12 overflow-hidden bg-side">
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
      <h1 className="font-display text-[30px] sm:text-[38px] leading-[1.08] font-bold tracking-[-0.025em]">
        {isSignup ? "Create your account" : "See how well a resume fits the job"}
      </h1>
      <p className="mt-3 text-[16px] text-muted">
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

const FOUND = [{ words: ["React", "TypeScript", "WCAG AA", "Jest", "Cypress"], tone: "tone-green" }];
const SAMPLE_LINES = [
  "Rebuilt the reporting dashboard in React, cutting load time by 40%",
  "Moved 200 components to TypeScript without pausing releases",
  "Led the accessibility review that reached WCAG AA",
  "Set up Jest and Cypress tests that run on every change",
];

/** A made-up resume, marked the way a real one is. */
function SampleReport() {
  return (
    <div className="relative w-full max-w-lg mt-6">
      <div className="px-10 pt-9 pb-11 bg-white text-[#17193a] rounded-sm -rotate-1">
        <p className="font-display text-[26px] font-bold tracking-tight">Alex Morgan</p>
        <p className="text-[15px] opacity-75">Frontend Engineer</p>
        <p className="mt-6 mb-2 font-display text-[17px] font-bold">Experience</p>
        <ul className="space-y-3 text-[15.5px] leading-relaxed">
          {SAMPLE_LINES.map((line) => (
            <li key={line}>
              <Highlight text={line} marks={FOUND} />
            </li>
          ))}
        </ul>
        <p className="mt-6 mb-2 font-display text-[17px] font-bold">The job also asks for</p>
        <p>
          <mark className="tone-pink">GraphQL</mark> <mark className="tone-pink">Docker</mark>
        </p>
      </div>
      <Score value={88} className="absolute -top-9 -right-4 h-22 min-w-30 text-[56px] tracking-tight rotate-3" />
    </div>
  );
}
