import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import toast from "react-hot-toast";
import { Page, Section, Sheet, SheetHeader } from "../components/Sheet";
import FileQueue, { DropArea, DropOverlay } from "../components/FileQueue";
import Button from "../components/ui/Button";
import { Field, Input, Textarea } from "../components/ui/Field";
import ProgressBar from "../components/ui/ProgressBar";
import usePdfDropzone from "../hooks/usePdfDropzone";
import { scoreFiles } from "../lib/analysis";
import { plural } from "../lib/format";
import { createRole, errorMessage } from "../services/api";

export default function NewRolePage() {
  const navigate = useNavigate();
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [files, setFiles] = useState([]);
  const [errors, setErrors] = useState({});
  const [creating, setCreating] = useState(false);
  const [progress, setProgress] = useState(null);

  const { getRootProps, getInputProps, isDragActive, open } = usePdfDropzone(setFiles, { disabled: creating });

  const handleSubmit = async (event) => {
    event.preventDefault();
    const missing = {
      ...(!title.trim() && { title: "Give the role a name." }),
      ...(!description.trim() && { description: "Paste the job description." }),
    };
    setErrors(missing);
    if (Object.keys(missing).length > 0) return;

    setCreating(true);
    let role;
    try {
      role = await createRole({ title, description });
    } catch (error) {
      toast.error(errorMessage(error));
      setCreating(false);
      return;
    }

    const { failed } = await scoreFiles(role.id, files, { onProgress: setProgress });
    if (failed.length > 0) {
      toast.error(`${plural(failed.length, "resume")} could not be scored. ${failed[0].reason}`, { duration: 7000 });
    }
    navigate(`/role/${role.id}`, { replace: true });
  };

  return (
    <div {...getRootProps()} className="focus:outline-none">
      <input {...getInputProps()} />
      <DropOverlay visible={isDragActive} />

      <Page>
        <Sheet>
          <SheetHeader title="New role" intro="Resumes are scored against what you write here. You can edit it later." />

          <form onSubmit={handleSubmit} noValidate>
            <Section title="The job" hint="Put extras under a heading such as Nice to have, and they will count for less.">
              <div className="space-y-5">
                <Field label="Role name" htmlFor="title" error={errors.title}>
                  <Input
                    id="title"
                    value={title}
                    onChange={(event) => {
                      setTitle(event.target.value);
                      setErrors((current) => ({ ...current, title: undefined }));
                    }}
                    invalid={Boolean(errors.title)}
                    disabled={creating}
                    autoFocus
                  />
                </Field>
                <Field label="Job description" htmlFor="description" error={errors.description}>
                  <Textarea
                    id="description"
                    value={description}
                    onChange={(event) => {
                      setDescription(event.target.value);
                      setErrors((current) => ({ ...current, description: undefined }));
                    }}
                    invalid={Boolean(errors.description)}
                    disabled={creating}
                    className="min-h-72 font-serif"
                  />
                </Field>
              </div>
            </Section>

            <Section title="Resumes" hint="Optional. You can add them later too.">
              <DropArea isDragActive={isDragActive} onBrowse={open} disabled={creating} />
              {files.length > 0 && (
                <div className="mt-4">
                  <FileQueue
                    files={files}
                    disabled={creating}
                    onRemove={(file) => setFiles((current) => current.filter((item) => item !== file))}
                  />
                </div>
              )}
            </Section>

            <div className="border-t border-line pt-6 space-y-5 lg:pl-[13rem]">
              {progress && <ProgressBar {...progress} />}
              <div className="flex gap-2">
                <Button type="submit" variant="primary" loading={creating}>
                  {creating
                    ? progress
                      ? "Scoring resumes"
                      : "Creating role"
                    : files.length > 0
                      ? `Create and score ${plural(files.length, "resume")}`
                      : "Create role"}
                </Button>
                <Button variant="ghost" onClick={() => navigate(-1)} disabled={creating}>
                  Cancel
                </Button>
              </div>
            </div>
          </form>
        </Sheet>
      </Page>
    </div>
  );
}
