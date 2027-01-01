import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import toast from "react-hot-toast";
import FileQueue, { DropArea, DropOverlay } from "../../components/FileQueue";
import { Page, PageHeader } from "../../components/Page";
import { ScoringProgress } from "../../components/Progress";
import Button from "../../components/ui/Button";
import Card from "../../components/ui/Card";
import { Field, Input, Textarea } from "../../components/ui/Field";
import usePdfDropzone from "../../hooks/usePdfDropzone";
import { scoreFiles } from "../../lib/analysis";
import { plural } from "../../lib/format";
import { createRole, errorMessage } from "../../services/api";

export default function NewRolePage() {
  const navigate = useNavigate();
  const [role, setRole] = useState({ title: "", description: "" });
  const [files, setFiles] = useState([]);
  const [errors, setErrors] = useState({});
  const [creating, setCreating] = useState(false);
  const [progress, setProgress] = useState(null);

  const { getRootProps, getInputProps, isDragActive, open } = usePdfDropzone(setFiles, { disabled: creating });

  const fieldProps = (name) => ({
    id: name,
    value: role[name],
    invalid: Boolean(errors[name]),
    disabled: creating,
    onChange: (event) => {
      setRole({ ...role, [name]: event.target.value });
      setErrors({ ...errors, [name]: undefined });
    },
  });

  const handleSubmit = async (event) => {
    event.preventDefault();
    const missing = {
      ...(!role.title.trim() && { title: "Give the role a name." }),
      ...(!role.description.trim() && { description: "Paste the job description." }),
    };
    setErrors(missing);
    if (Object.keys(missing).length > 0) return;

    setCreating(true);
    let created;
    try {
      created = await createRole(role);
    } catch (error) {
      toast.error(errorMessage(error));
      setCreating(false);
      return;
    }

    const { failed } = await scoreFiles(created.id, files, { onProgress: setProgress });
    if (failed.length > 0) {
      toast.error(`${plural(failed.length, "resume")} could not be scored. ${failed[0].reason}`, { duration: 7000 });
    }
    navigate(`/roles/${created.id}`, { replace: true });
  };

  return (
    <div {...getRootProps()} className="focus:outline-none">
      <input {...getInputProps()} aria-label="Resumes" />
      <DropOverlay visible={isDragActive} />

      <Page narrow>
        <PageHeader crumbs={[{ to: "/roles", label: "Roles" }]} title="New role" intro="Resumes are scored against what you write here. You can edit it later." />
        <form onSubmit={handleSubmit} noValidate className="space-y-4">
          <Card title="1. The job">
            <div className="space-y-4">
              <Field label="Role name" htmlFor="title" error={errors.title}>
                <Input placeholder="Senior Frontend Engineer" {...fieldProps("title")} />
              </Field>
              <Field
                label="Job description"
                htmlFor="description"
                error={errors.description}
                hint="Put extras under a heading such as Nice to have, and they will count for less."
              >
                <Textarea className="min-h-56" {...fieldProps("description")} />
              </Field>
            </div>
          </Card>
          <Card title="2. Resumes" hint="Optional, you can add them later too">
            <DropArea isDragActive={isDragActive} onBrowse={open} disabled={creating} />
            {files.length > 0 && (
              <div className="mt-3">
                <FileQueue files={files} disabled={creating} onRemove={(file) => setFiles((current) => current.filter((item) => item !== file))} />
              </div>
            )}
          </Card>
          {progress ? (
            <ScoringProgress {...progress} />
          ) : (
            <Button type="submit" variant="primary" loading={creating} className="max-sm:w-full">
              {creating ? "Creating role" : files.length > 0 ? `Create and score ${plural(files.length, "resume")}` : "Create role"}
            </Button>
          )}
        </form>
      </Page>
    </div>
  );
}
