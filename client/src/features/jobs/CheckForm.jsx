import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import toast from "react-hot-toast";
import Button from "../../components/ui/Button";
import { Field, Input, Textarea } from "../../components/ui/Field";
import { scoringOptions } from "../../lib/settings";
import { createJob, errorMessage } from "../../services/api";

/** Paste a job, get a report. */
export default function CheckForm() {
  const navigate = useNavigate();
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
      const created = await createJob(job, scoringOptions());
      navigate(`/job/${created.id}`);
    } catch (error) {
      toast.error(errorMessage(error));
      setChecking(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} noValidate className="space-y-5">
      <Field label="Job title and company" htmlFor="title" error={errors.title}>
        <Input placeholder="Frontend Engineer at Acme" {...fieldProps("title")} />
      </Field>
      <Field
        label="Job description"
        htmlFor="description"
        error={errors.description}
        hint="Paste the whole post. Skills under a heading such as Nice to have count for less."
      >
        <Textarea className="min-h-64" {...fieldProps("description")} />
      </Field>
      <Button type="submit" variant="primary" loading={checking}>
        {checking ? "Checking your resume" : "Check my match"}
      </Button>
    </form>
  );
}
