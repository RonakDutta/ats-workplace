import React, { useState } from "react";
import { useDropzone } from "react-dropzone";
import toast from "react-hot-toast";
import { Upload } from "lucide-react";
import { DropArea } from "../../components/FileQueue";
import Button from "../../components/ui/Button";
import { cn } from "../../lib/cn";
import { MAX_PDF_BYTES } from "../../lib/pdf";
import { createResume, errorMessage } from "../../services/api";

/**
 * Saves resumes as soon as they are dropped or chosen. `onAdded` gets each one.
 * `compact` is one line, for where there already are resumes.
 */
export default function AddResumes({ onAdded, compact, disabled, title }) {
  const [reading, setReading] = useState(null);

  const upload = async (files) => {
    for (const file of files) {
      setReading(file.name);
      try {
        onAdded(await createResume(file));
      } catch (error) {
        toast.error(`${file.name}: ${errorMessage(error)}`, { duration: 7000 });
      }
    }
    setReading(null);
  };

  const busy = disabled || reading !== null;
  const { getRootProps, getInputProps, isDragActive, open } = useDropzone({
    onDropAccepted: upload,
    onDropRejected: () => toast.error("Only PDFs up to 10 MB work."),
    accept: { "application/pdf": [".pdf"] },
    maxSize: MAX_PDF_BYTES,
    disabled: busy,
    noClick: true,
    noKeyboard: true,
  });

  return (
    <div {...getRootProps()} className="focus:outline-none">
      <input {...getInputProps()} aria-label="Your resumes" />
      {compact ? (
        <div
          className={cn(
            "flex flex-wrap items-center justify-between gap-x-4 gap-y-2 px-3 py-2 rounded-lg border border-dashed",
            isDragActive ? "border-accent bg-accent-soft" : "border-line-strong",
          )}
        >
          <p className="min-w-0 break-words text-faint">{isDragActive ? "Let go to add it" : reading ? `Reading ${reading}` : `${title}. Drop a PDF here, or`}</p>
          <Button size="sm" onClick={open} disabled={busy}>
            <Upload className="size-3.5" />
            {reading ? "One moment" : "Choose a PDF"}
          </Button>
        </div>
      ) : (
        <DropArea
          isDragActive={isDragActive}
          onBrowse={open}
          disabled={busy}
          title={reading ? `Reading ${reading}` : title}
          hint="PDF, up to 10 MB. Only you can see it."
          action={reading ? "One moment" : "Choose a PDF"}
        />
      )}
    </div>
  );
}
