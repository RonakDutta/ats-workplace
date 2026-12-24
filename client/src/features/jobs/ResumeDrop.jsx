import React from "react";
import { FileUp } from "lucide-react";
import Button from "../../components/ui/Button";
import useResumeUpload from "../../hooks/useResumeUpload";
import { cn } from "../../lib/cn";

/** Where a job seeker adds their resume the first time. */
export default function ResumeDrop({ onSaved }) {
  const { getRootProps, getInputProps, isDragActive, open, uploading } = useResumeUpload(onSaved);

  return (
    <div
      {...getRootProps()}
      className={cn(
        "flex flex-col items-center text-center px-6 py-12 sm:py-16 rounded-3xl border-2 border-dashed transition-colors",
        isDragActive ? "border-accent bg-accent-soft" : "border-line-strong bg-sheet",
      )}
    >
      <input {...getInputProps()} aria-label="Your resume" />
      <span className="flex items-center justify-center size-14 rounded-2xl bg-accent-soft text-accent">
        <FileUp className="size-6" />
      </span>
      <p className="mt-5 text-[20px] font-bold tracking-tight">
        {isDragActive ? "Let go to add it" : "Drop your resume here"}
      </p>
      <p className="mt-1 text-muted">One PDF, up to 10 MB. Only you can see it.</p>
      <Button variant="primary" onClick={open} loading={uploading} className="mt-6">
        {uploading ? "Reading your resume" : "Choose a PDF"}
      </Button>
    </div>
  );
}
