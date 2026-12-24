import React from "react";
import toast from "react-hot-toast";
import { FileText, Trash2 } from "lucide-react";
import Card, { Chip, Chips } from "../../components/Card";
import Button from "../../components/ui/Button";
import { useConfirm } from "../../components/ui/confirm-context";
import useResumeUpload from "../../hooks/useResumeUpload";
import { formatYears } from "../../lib/candidates";
import { formatDate, plural } from "../../lib/format";
import { deleteResume, errorMessage } from "../../services/api";

const SHOWN_SKILLS = 10;

/** The saved resume and what could be read from it, which is what every score is based on. */
export default function ResumeCard({ resume, onSaved, onDeleted }) {
  const confirm = useConfirm();
  const { getRootProps, getInputProps, open, uploading } = useResumeUpload(onSaved);
  const { skills, profile } = resume;
  const facts = [profile.name, formatYears(profile.years_experience), profile.email].filter(Boolean);
  const hidden = skills.length - SHOWN_SKILLS;

  const handleDelete = async () => {
    const ok = await confirm({
      title: "Delete your resume?",
      description: "The resume and every report made from it are deleted for good.",
      confirmLabel: "Delete resume",
      destructive: true,
    });
    if (!ok) return;
    try {
      await deleteResume();
      await onDeleted();
    } catch (error) {
      toast.error(errorMessage(error));
    }
  };

  return (
    <Card title="Your resume">
      <div {...getRootProps()}>
        <input {...getInputProps()} aria-label="A new version of your resume" />
        <div className="flex items-center gap-3">
          <span className="flex items-center justify-center size-11 shrink-0 rounded-xl bg-accent-soft text-accent">
            <FileText className="size-5" />
          </span>
          <div className="min-w-0">
            <p className="font-semibold truncate">{resume.filename}</p>
            <p className="text-[14px] text-faint">Added {formatDate(resume.updated_at)}</p>
          </div>
        </div>

        {facts.length > 0 && <p className="mt-4 text-[15px] text-muted break-words">{facts.join(" · ")}</p>}

        <p className="mt-5 mb-2.5 text-[15px] font-semibold">
          {skills.length > 0 ? `${plural(skills.length, "skill")} we can read` : "No known skills found"}
        </p>
        <Chips>
          {skills.slice(0, SHOWN_SKILLS).map((skill) => (
            <Chip key={skill}>{skill}</Chip>
          ))}
          {hidden > 0 && <Chip tone="missing">{hidden} more</Chip>}
        </Chips>

        <div className="mt-6 flex gap-2">
          <Button onClick={open} loading={uploading} className="flex-1">
            {uploading ? "Reading your resume" : "Upload a new version"}
          </Button>
          <Button variant="danger" onClick={handleDelete} disabled={uploading} aria-label="Delete your resume">
            <Trash2 className="size-4" />
          </Button>
        </div>
      </div>
    </Card>
  );
}
