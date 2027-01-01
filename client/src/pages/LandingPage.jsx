import React from "react";
import { Link } from "react-router-dom";
import { ArrowRight, Gauge, ListChecks, Quote } from "lucide-react";
import Logo from "../components/Logo";
import Showpiece from "../components/Showpiece";
import { ButtonLink } from "../components/ui/Button";
import Example from "../features/landing/Example";
import MatchScene from "../features/landing/MatchScene";
import ThemeButton from "../features/shell/ThemeButton";
import usePageTitle from "../hooks/usePageTitle";
import { cn } from "../lib/cn";

const POINTS = [
  { icon: Gauge, hue: "hue-sky", title: "A score for this job", body: "Out of 100, for one resume and one post. Not a grade for your resume in general." },
  { icon: Quote, hue: "hue-lilac", title: "The line that proves it", body: "Every skill it finds comes with the sentence it was found in, so you can check it yourself." },
  { icon: ListChecks, hue: "hue-coral", title: "What to fix first", body: "The gaps that matter most are at the top. Upload a better version and see what changed." },
];

/** What a visitor sees first: what this is, how it looks, and the way in. */
export default function LandingPage() {
  usePageTitle();

  return (
    <div className="relative isolate min-h-dvh overflow-x-clip">
      <div aria-hidden="true" className="skyline absolute inset-x-0 top-0 h-[64rem] -z-10" />
      <div className="max-w-[78rem] mx-auto px-5 sm:px-8 pt-[env(safe-area-inset-top,0px)] pb-[max(2rem,env(safe-area-inset-bottom,0px))]">
        <header className="flex items-center gap-2 h-18">
          <Logo />
          <span className="flex-1" />
          <ThemeButton />
          <ButtonLink to="/signin" variant="secondary">
            Sign in
          </ButtonLink>
          <ButtonLink to="/signup" variant="primary" className="max-sm:hidden">
            Create account
          </ButtonLink>
        </header>

        <main>
          <section className="grid items-center gap-x-14 gap-y-12 pt-8 pb-14 sm:pt-14 sm:pb-20 lg:grid-cols-[minmax(0,1.08fr)_minmax(0,1fr)] lg:pt-16 lg:pb-28">
            <div>
              <h1 className="rise text-[clamp(2.75rem,11.5vw,4.25rem)] lg:text-[clamp(3.5rem,5.6vw,5.25rem)] leading-[0.98] font-bold tracking-[-0.05em]">
                See your resume the way <span className="text-accent">the job does.</span>
              </h1>
              <p className="rise mt-6 text-[17px] sm:text-[20px] leading-normal text-muted max-w-[40ch]" style={{ animationDelay: "80ms" }}>
                Paste a job post, add your resume, and know where you stand before you apply.
              </p>
              <div className="rise flex flex-wrap gap-3 mt-8" style={{ animationDelay: "150ms" }}>
                <ButtonLink to="/signup" variant="primary" size="lg">
                  Score my resume
                  <ArrowRight className="size-4.5" />
                </ButtonLink>
                <ButtonLink to="/signup?for=hiring" size="lg">
                  I&apos;m hiring
                </ButtonLink>
              </div>
            </div>
            <MatchScene className="max-w-[36rem] mx-auto" />
          </section>

          <ul className="grid gap-x-10 gap-y-7 pb-16 sm:pb-20 sm:grid-cols-3 lg:pb-28">
            {POINTS.map(({ icon: Icon, hue, title, body }) => (
              <li key={title} className="flex gap-4 sm:block">
                <span aria-hidden="true" className={cn("flex items-center justify-center size-11 shrink-0 rounded-xl bg-hue-soft text-hue-ink", hue)}>
                  <Icon className="size-5.5" />
                </span>
                <div>
                  <h2 className="sm:mt-4 text-[18px] leading-snug font-bold tracking-[-0.02em]">{title}</h2>
                  <p className="mt-1 text-[15px] text-muted max-w-[38ch]">{body}</p>
                </div>
              </li>
            ))}
          </ul>

          <Example />

          <div className="@container mt-20 lg:mt-28">
            <Showpiece>
              <div className="flex flex-col items-center py-8 sm:py-12 text-center">
                <h2 className="text-[32px] sm:text-[46px] leading-[1.05] font-bold tracking-[-0.04em] max-w-[18ch]">Bring a resume and a job post.</h2>
                <p className="mt-3 text-[16px] sm:text-[18px] text-muted">Add both and read your first report.</p>
                <ButtonLink to="/signup" variant="primary" size="lg" className="mt-7">
                  Get my first score
                  <ArrowRight className="size-4.5" />
                </ButtonLink>
              </div>
            </Showpiece>
          </div>
        </main>

        <footer className="flex flex-wrap items-center justify-between gap-x-6 gap-y-3 mt-12 text-[13.5px] text-faint">
          <Logo />
          <p>
            Already have an account?{" "}
            <Link to="/signin" className="link">
              Sign in
            </Link>
          </p>
        </footer>
      </div>
    </div>
  );
}
