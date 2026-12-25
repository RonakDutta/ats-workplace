import { useCallback } from "react";
import { useDropzone } from "react-dropzone";
import toast from "react-hot-toast";
import { plural } from "../lib/format";
import { MAX_PDF_BYTES } from "../lib/pdf";

/** Drop target for resumes. Files already in the list, by name, are skipped. */
export default function usePdfDropzone(setFiles, { disabled } = {}) {
  const onDrop = useCallback(
    (accepted) => {
      setFiles((current) => {
        const names = new Set(current.map((file) => file.name));
        return [...current, ...accepted.filter((file) => !names.has(file.name))];
      });
    },
    [setFiles],
  );

  return useDropzone({
    onDrop,
    disabled,
    accept: { "application/pdf": [".pdf"] },
    maxSize: MAX_PDF_BYTES,
    noClick: true,
    noKeyboard: true,
    onDropRejected: (rejected) =>
      toast.error(`${plural(rejected.length, "file")} skipped. Only PDFs up to 10 MB work.`),
  });
}
