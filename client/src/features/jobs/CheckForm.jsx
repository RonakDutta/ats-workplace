import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import toast from "react-hot-toast";
import Button from "../../components/ui/Button";
import { Field, Input, Textarea } from "../../components/ui/Field";
import ProgressBar from "../../components/ui/ProgressBar";
import useJobChecks from "../../hooks/useJobChecks";
import { plural } from "../../lib/format";
import { createJob, errorMessage } from "../../services/api";
import { pendingChecks } from "../../lib/jobs";

/** Paste a job, and every resume is scored against it. */
export default function CheckForm({ resumes }) {
  const navigate = useNavigate();
  const { progress, run } = useJobChecks();
  const [job, setJob] = useState({ title: "", description: "" });
  const [errors, setErrors] = useState({});
  const [checking, setChecking] = useState(false);

  const fieldProps = (name) => ({
    id: name,
    value: job[name],
    invalid: Boolean(errors[name]),
    disabled: checking,
    onChange: (event) => {
      setJob({ ...job, [name]: event.target.value });
      setErrors({ ...errors, [name]: undefined });
    },
  });

  const handleSubmit = async (event) => {
    event.preventDefault();
    const found = {
      ...(!job.title.trim() && { title: "Give the job a name." }),
      ...(!job.description.trim() && { description: "Paste the job description." }),
    };
    setErrors(found);
    if (Object.keys(found).length > 0) return;

    setChecking(true);
    try {
      const created = await createJob(job);
      // The job is saved now. If a check fails, its page offers to try again.
      await run(pendingChecks([created]));
      navigate(`/job/${created.id}`);
    } catch (error) {
      toast.error(errorMessage(error));
      setChecking(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} noValidate className="space-y-5">
      <Field label="Job title and company" htmlFor="title" error={errors.title}>
        <Input placeholder="Frontend Engineer at Acme" autoFocus className="h-11 font-semibold" {...fieldProps("title")} />
      </Field>
      <Field
        label="Job description"
        htmlFor="description"
        error={errors.description}
        hint="Paste the whole post. Skills under a heading such as Nice to have count for less."
      >
        <Textarea className="min-h-44 sm:min-h-[45dvh]" {...fieldProps("description")} />
      </Field>
      {progress ? (
        <ProgressBar {...progress} />
      ) : (
        <Button type="submit" variant="primary" loading={checking}>
          {checking ? "Checking" : resumes.length === 1 ? "Check my match" : `Check all ${plural(resumes.length, "resume")}`}
        </Button>
      )}
    </form>
  );
}
