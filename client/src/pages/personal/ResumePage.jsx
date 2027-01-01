import React from "react";
import { useParams } from "react-router-dom";
import { CircleAlert, CircleCheck, Gauge, MoreHorizontal } from "lucide-react";
import Highlight from "../../components/Highlight";
import { Columns, Page, PageHeader, PageStatus } from "../../components/Page";
import { Working } from "../../components/Progress";
import { Badges } from "../../components/ui/Badge";
import Button, { ButtonLink } from "../../components/ui/Button";
import Card from "../../components/ui/Card";
import Menu from "../../components/ui/Menu";
import ResumeMenuItems from "../../features/resumes/ResumeMenuItems";
import useResumeActions from "../../features/resumes/useResumeActions";
import useLoad from "../../hooks/useLoad";
import { formatYears } from "../../lib/candidates";
import { cn } from "../../lib/cn";
import { formatDate } from "../../lib/format";
import { checkResume } from "../../lib/resumeChecks";
import { getResumeById } from "../../services/api";

/** One resume the way the scoring sees it, and what is wrong with it before any job comes in. */
export default function ResumePage() {
  const { resumeId } = useParams();
  const { data: resume, failed, retry } = useLoad(getResumeById, resumeId);
  const actions = useResumeActions();
  if (!resume) return <PageStatus title="Resume" failed={failed} what="this resume" onRetry={retry} />;

  const { name, email, phone, years_experience } = resume.profile;
  const facts = { Name: name, Email: email, Phone: phone, Experience: formatYears(years_experience) };

  return (
    <Page>
      <PageHeader
        crumbs={[{ to: "/resumes", label: "My resumes" }]}
        title={resume.name}
        intro={`${resume.filename}, updated ${formatDate(resume.updated_at)}`}
        actions={
          <>
            <ButtonLink to={`/score?resume=${resume.id}`} variant="primary">
              <Gauge className="size-4" />
              Score against a job
            </ButtonLink>
            <Menu
              width={208}
              trigger={(props) => (
                <Button {...props} aria-label="More actions" className="px-2.5" disabled={actions.replacing}>
                  <MoreHorizontal className="size-4.5" />
                </Button>
              )}
            >
              <ResumeMenuItems resume={resume} actions={actions} />
            </Menu>
          </>
        }
      />
      {actions.replacing && (
        <div className="mb-4">
          <Card>
            <Working>Reading the new version.</Working>
          </Card>
        </div>
      )}
      <Columns
        side={
          <>
            <Card title="What we could read">
              <dl className="space-y-2.5">
                {Object.entries(facts).map(([label, value]) => (
                  <div key={label} className="grid grid-cols-[5.5rem_minmax(0,1fr)] gap-2">
                    <dt className="text-faint">{label}</dt>
                    <dd className="break-words">{value ?? <span className="text-faint">Not found</span>}</dd>
                  </div>
                ))}
              </dl>
            </Card>
            <Card title={`Skills (${resume.skills.length})`} hint="Only these can count towards a score">
              {resume.skills.length > 0 ? <Badges items={resume.skills} /> : <p className="text-muted">No known skills were found.</p>}
            </Card>
          </>
        }
      >
        <HealthCheck resume={resume} />
        <Card title="Text in your PDF" hint="If something is missing here, scoring cannot see it">
          <p className="whitespace-pre-line text-muted break-words">
            <Highlight text={resume.resume_text} marks={[{ words: resume.skills, tone: "tone-info" }]} />
          </p>
        </Card>
      </Columns>
    </Page>
  );
}

function HealthCheck({ resume }) {
  const checks = checkResume(resume);
  const passed = checks.filter(({ ok }) => ok).length;
  // What needs work is what matters, so it comes first.
  const ordered = [...checks].sort((a, b) => a.ok - b.ok);

  return (
    <Card
      flush
      title="Health check"
      hint="What matters for any job"
      aside={
        <span className="text-muted">
          <span className="font-semibold text-ink tabular-nums">
            {passed} of {checks.length}
          </span>{" "}
          passed
        </span>
      }
    >
      <ul className="divide-y divide-line">
        {ordered.map(({ id, ok, title, detail }) => {
          const Icon = ok ? CircleCheck : CircleAlert;
          return (
            <li key={id} className={cn("flex gap-3 px-4 py-2.5", ok ? "tone-good" : "tone-warn")}>
              <Icon aria-label={ok ? "Passed" : "Needs work"} className="size-4.5 mt-0.5 shrink-0 text-tone-ink" />
              <div>
                <p className={cn(!ok && "font-medium")}>{title}</p>
                {detail && <p className="text-muted">{detail}</p>}
              </div>
            </li>
          );
        })}
      </ul>
    </Card>
  );
}
