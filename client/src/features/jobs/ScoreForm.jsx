import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import toast from "react-hot-toast";
import { FileText } from "lucide-react";
import { Working } from "../../components/Progress";
import Button from "../../components/ui/Button";
import Card from "../../components/ui/Card";
import { Field, Input, Textarea } from "../../components/ui/Field";
import AddResumes from "../resumes/AddResumes";
import useScoreJob from "../../hooks/useScoreJob";
import { REFRESH, announce } from "../../lib/events";
import { cn } from "../../lib/cn";
import { formatDate, plural } from "../../lib/format";
import { titleFrom } from "../../lib/jobs";
import { createJob, errorMessage } from "../../services/api";

/** The whole job of this side of the app: one resume, one job post, one score. */
export default function ScoreForm({ resumes, preferredId }) {
  const navigate = useNavigate();
  const { score } = useScoreJob();
  const [pickedId, setPickedId] = useState(preferredId);
  const [description, setDescription] = useState("");
  const [title, setTitle] = useState("");
  const [errors, setErrors] = useState({});
  const [scoring, setScoring] = useState(false);

  // The newest one is the best guess until something is picked.
  const resume = resumes.find(({ id }) => id === pickedId) ?? resumes.at(-1);

  const handleSubmit = async (event) => {
    event.preventDefault();
    const found = {
      ...(!resume && { resume: "Add your resume first." }),
      ...(!description.trim() && { description: "Paste the job post here." }),
    };
    setErrors(found);
    if (Object.keys(found).length > 0) return;

    setScoring(true);
    try {
      const job = await createJob({ title: title.trim() || titleFrom(description), description });
      // The job is saved now. If scoring fails, its page offers to try again.
      await score(job.id, resume.id);
      navigate(`/scores/${job.id}`);
    } catch (error) {
      toast.error(errorMessage(error));
      setScoring(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} noValidate className="space-y-4">
      <Card title="1. Your resume">
        {resumes.length > 0 && (
          <fieldset disabled={scoring} className="grid gap-2 @xl:grid-cols-2 mb-3">
            <legend className="sr-only">Which resume</legend>
            {resumes.map((item) => (
              <ResumeOption key={item.id} resume={item} checked={item.id === resume.id} onPick={() => setPickedId(item.id)} />
            ))}
          </fieldset>
        )}
        <AddResumes
          compact={resumes.length > 0}
          disabled={scoring}
          title={resumes.length > 0 ? "Use another resume" : "Drop your resume here"}
          onAdded={(added) => {
            setPickedId(added.id);
            setErrors((current) => ({ ...current, resume: undefined }));
            announce(REFRESH);
          }}
        />
        {errors.resume && <p className="mt-2 text-[13px] text-danger">{errors.resume}</p>}
      </Card>

      <Card title="2. The job">
        <div className="space-y-4">
          <Field label="Job post" htmlFor="description" error={errors.description} hint="Paste all of it. Skills under a heading such as Nice to have count for less.">
            <Textarea
              id="description"
              value={description}
              invalid={Boolean(errors.description)}
              disabled={scoring}
              onChange={(event) => {
                setDescription(event.target.value);
                setErrors((current) => ({ ...current, description: undefined }));
              }}
              className="min-h-52"
            />
          </Field>
          <Field label="Name (optional)" htmlFor="title" hint="So you can find it again. Left empty, we use the first line of the post.">
            <Input id="title" value={title} disabled={scoring} placeholder="Frontend Engineer at Acme" onChange={(event) => setTitle(event.target.value)} />
          </Field>
        </div>
      </Card>

      {scoring ? (
        <Card>
          <Working>Comparing {resume.name} with the job. This can take up to a minute if the server was asleep.</Working>
        </Card>
      ) : (
        <Button type="submit" variant="primary" className="max-sm:w-full">
          Score my resume
        </Button>
      )}
    </form>
  );
}

function ResumeOption({ resume, checked, onPick }) {
  return (
    <label
      className={cn(
        "flex items-center gap-3 min-w-0 px-3 py-2.5 rounded-lg border cursor-pointer transition-colors duration-150",
        "has-focus-visible:outline-2 has-focus-visible:outline-offset-2 has-focus-visible:outline-accent",
        checked ? "border-accent bg-accent-soft" : "border-line-strong hover:bg-hover",
      )}
    >
      <input type="radio" name="resume" checked={checked} onChange={onPick} className="sr-only" />
      <FileText className={cn("size-4.5 shrink-0", checked ? "text-accent" : "text-faint")} />
      <span className="min-w-0">
        <span className="block font-medium truncate">{resume.name}</span>
        <span className="block text-[13px] text-faint truncate">
          {plural(resume.skills.length, "skill")}, updated {formatDate(resume.updated_at)}
        </span>
      </span>
    </label>
  );
}
