import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import { ArrowUp, Gauge, ListChecks, Moon, Quote, Sun } from "lucide-react";
import Logo from "../components/Logo";
import Button, { IconButton } from "../components/ui/Button";
import { Field, Input, SecretInput } from "../components/ui/Field";
import AccountTypePicker from "../features/account/AccountTypePicker";
import Example from "../features/landing/Example";
import usePageTitle from "../hooks/usePageTitle";
import { cn } from "../lib/cn";
import { setSession } from "../lib/session";
import { useTheme } from "../lib/theme";
import { errorMessage, loginUser, signupUser } from "../services/api";

const MIN_PASSWORD = 6;

const POINTS = [
  { icon: Gauge, hue: "hue-sky", title: "A score out of 100", body: "For this resume and this job, not in general." },
  { icon: Quote, hue: "hue-lilac", title: "The line that proves it", body: "Every skill found comes with the sentence it was found in." },
  { icon: ListChecks, hue: "hue-coral", title: "What to fix first", body: "The gaps that cost the most, at the top." },
];

/** The landing page: what this is, the form to get in, and an example to play with. */
export default function AuthPage() {
  const [isSignup, setIsSignup] = useState(false);
  const { dark, setTheme } = useTheme();

  const openSignup = () => {
    setIsSignup(true);
    window.scrollTo({ top: 0, behavior: window.matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth" });
  };

  return (
    <div className="relative isolate min-h-dvh overflow-x-clip">
      <div aria-hidden="true" className="skyline absolute inset-x-0 top-0 h-[60rem] -z-10" />
      <div className="max-w-[76rem] mx-auto px-5 sm:px-8 pt-[env(safe-area-inset-top,0px)] pb-[max(3rem,env(safe-area-inset-bottom,0px))]">
        <header className="flex items-center justify-between h-18">
          <Logo />
          <IconButton icon={dark ? Sun : Moon} label={dark ? "Use light mode" : "Use dark mode"} onClick={() => setTheme(dark ? "light" : "dark")} />
        </header>

        <main>
          <div className="grid items-start gap-x-16 gap-y-10 pt-6 pb-16 sm:pt-10 lg:grid-cols-[minmax(0,1fr)_25.5rem] lg:pt-14 lg:pb-24">
            <div className="lg:pt-6">
              <h1 className="rise text-[42px] sm:text-[60px] xl:text-[70px] leading-[1.02] font-bold tracking-[-0.045em]">
                See your resume the way <span className="text-accent">the job does.</span>
              </h1>
              <p className="rise mt-5 text-[17px] sm:text-[19px] leading-normal text-muted max-w-[46ch]" style={{ animationDelay: "80ms" }}>
                Paste a job post, add your resume, and know where you stand before you apply. Hiring? Rank every applicant the same way.
              </p>
              <ul className="max-lg:hidden mt-9 grid gap-5 xl:grid-cols-3">
                {POINTS.map(({ icon: Icon, hue, title, body }, index) => (
                  <li key={title} className="rise flex gap-3.5 xl:block" style={{ animationDelay: `${160 + index * 70}ms` }}>
                    <span aria-hidden="true" className={cn("flex items-center justify-center size-10 shrink-0 rounded-xl bg-hue-soft text-hue-ink", hue)}>
                      <Icon className="size-5" />
                    </span>
                    <div className="xl:mt-3">
                      <p className="font-semibold">{title}</p>
                      <p className="text-[13.5px] text-muted">{body}</p>
                    </div>
                  </li>
                ))}
              </ul>
            </div>
            <div className="rise rounded-2xl border border-line bg-sheet p-6 sm:p-8 shadow-[0_30px_60px_-28px_rgb(20_70_140/0.45)]" style={{ animationDelay: "120ms" }}>
              <AuthForm key={isSignup} isSignup={isSignup} onSwitch={() => setIsSignup(!isSignup)} />
            </div>
          </div>

          <Example />
        </main>

        <footer className="flex flex-wrap items-center justify-between gap-x-6 gap-y-4 mt-14 pt-8 border-t border-line">
          <p className="text-[20px] font-semibold tracking-[-0.02em]">Your turn. Bring a resume and a job post.</p>
          <Button variant="primary" onClick={openSignup}>
            Get your first score
            <ArrowUp className="size-4" />
          </Button>
        </footer>
      </div>
    </div>
  );
}

function AuthForm({ isSignup, onSwitch }) {
  const navigate = useNavigate();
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
      <h2 className="text-[24px] leading-tight font-bold tracking-[-0.025em]">
        {isSignup ? "Create your account" : "Sign in"}
      </h2>
      <p className="mt-1.5 text-muted">
        {isSignup
          ? "Pick what you are here for. You can switch any time."
          : "Welcome back. Your scores are where you left them."}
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
          onClick={onSwitch}
        >
          {isSignup ? "Sign in" : "Create an account"}
        </button>
      </p>
    </>
  );
}
