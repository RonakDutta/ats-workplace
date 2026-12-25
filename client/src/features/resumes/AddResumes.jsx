import React, { useState } from "react";
import { useDropzone } from "react-dropzone";
import toast from "react-hot-toast";
import { DropArea } from "../../components/FileQueue";
import { MAX_PDF_BYTES } from "../../lib/pdf";
import { createResume, errorMessage } from "../../services/api";

/** Saves resumes as soon as they are dropped or chosen. `onAdded` gets each one. */
export default function AddResumes({ onAdded, large, title }) {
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

  const { getRootProps, getInputProps, isDragActive, open } = useDropzone({
    onDropAccepted: upload,
    onDropRejected: () => toast.error("Only PDFs up to 10 MB work."),
    accept: { "application/pdf": [".pdf"] },
    maxSize: MAX_PDF_BYTES,
    disabled: reading !== null,
    noClick: true,
    noKeyboard: true,
  });

  return (
    <div {...getRootProps()} className="grid h-full focus:outline-none">
      <input {...getInputProps()} aria-label="Your resumes" />
      <DropArea
        isDragActive={isDragActive}
        onBrowse={open}
        disabled={reading !== null}
        large={large}
        title={reading ? `Reading ${reading}` : title}
        hint="PDF, up to 10 MB. Only you can see it."
        action={reading ? "One moment" : "Choose a PDF"}
      />
    </div>
  );
}
