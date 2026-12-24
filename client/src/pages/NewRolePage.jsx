import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import toast from "react-hot-toast";
import Card from "../components/Card";
import { Columns, Page, PageHeader } from "../components/Page";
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

  const submitLabel = () => {
    if (creating) return progress ? "Scoring resumes" : "Creating role";
    return files.length > 0 ? `Create and score ${plural(files.length, "resume")}` : "Create role";
  };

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
    navigate(`/role/${created.id}`, { replace: true });
  };

  return (
    <div {...getRootProps()} className="focus:outline-none">
      <input {...getInputProps()} />
      <DropOverlay visible={isDragActive} />

      <Page>
        <PageHeader
          back={{ to: "/", label: "Home" }}
          title="New role"
          intro="Resumes are scored against what you write here. You can edit it later."
        />
        <form onSubmit={handleSubmit} noValidate>
          <Columns
            side={
              <Card title="Resumes" hint="Optional. You can add them later too.">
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
                {progress && (
                  <div className="mt-5">
                    <ProgressBar {...progress} />
                  </div>
                )}
                <Button type="submit" variant="primary" loading={creating} className="mt-5 w-full">
                  {submitLabel()}
                </Button>
              </Card>
            }
          >
            <Card>
              <div className="space-y-5">
                <Field label="Role name" htmlFor="title" error={errors.title}>
                  <Input placeholder="Senior Frontend Engineer" autoFocus {...fieldProps("title")} />
                </Field>
                <Field
                  label="Job description"
                  htmlFor="description"
                  error={errors.description}
                  hint="Put extras under a heading such as Nice to have, and they will count for less."
                >
                  <Textarea className="min-h-96" {...fieldProps("description")} />
                </Field>
              </div>
            </Card>
          </Columns>
        </form>
      </Page>
    </div>
  );
}
