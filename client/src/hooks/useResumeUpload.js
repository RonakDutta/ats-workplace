import { useState } from "react";
import { useDropzone } from "react-dropzone";
import toast from "react-hot-toast";
import { errorMessage, uploadResume } from "../services/api";

const MAX_PDF_BYTES = 10 * 1024 * 1024;

/** Saves a job seeker's resume as soon as it is chosen or dropped, then calls `onSaved` with it. */
export default function useResumeUpload(onSaved) {
  const [uploading, setUploading] = useState(false);

  const upload = async ([file]) => {
    if (!file) return;
    setUploading(true);
    try {
      await onSaved(await uploadResume(file));
    } catch (error) {
      toast.error(errorMessage(error), { duration: 7000 });
    }
    setUploading(false);
  };

  const dropzone = useDropzone({
    onDropAccepted: upload,
    onDropRejected: () => toast.error("Choose one PDF, up to 10 MB."),
    accept: { "application/pdf": [".pdf"] },
    maxSize: MAX_PDF_BYTES,
    multiple: false,
    disabled: uploading,
    noClick: true,
    noKeyboard: true,
  });
  return { ...dropzone, uploading };
}
