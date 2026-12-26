import React, { useState } from "react";
import { Pencil } from "lucide-react";
import Button from "../../components/ui/Button";
import Highlight from "../../components/Highlight";
import { Field, Input, Textarea } from "../../components/ui/Field";
import { parseDescription } from "../../lib/jobDescription";
import { errorMessage } from "../../services/api";

/**
 * The job description with its skills marked, see `Highlight`. `role` is a
 * recruiter's role or a seeker's job. Without `onSave` it cannot be edited.
 */
export default function JobDescription({ role, marks, nameLabel = "Role name", onSave, disabled }) {
  const [editing, setEditing] = useState(false);

  if (editing) {
    return (
      <EditForm
        role={role}
        nameLabel={nameLabel}
        onCancel={() => setEditing(false)}
        onSave={async (changes) => {
          await onSave(changes);
          setEditing(false);
        }}
      />
    );
  }

  return (
    <>
      <div className="flex items-center justify-between gap-4 mb-4">
        <h2 className="font-display text-[19px] font-bold tracking-tight">Job description</h2>
        {onSave && (
          <Button size="sm" onClick={() => setEditing(true)} disabled={disabled}>
            <Pencil className="size-3.5" />
            Edit
          </Button>
        )}
      </div>
      <div className="space-y-3 leading-relaxed max-w-[70ch] break-words">
        {parseDescription(role.description).map((block, index) => (
          <Block key={index} block={block} marks={marks} />
        ))}
      </div>
    </>
  );
}

function Block({ block, marks }) {
  if (block.type === "heading") {
    return <h3 className="pt-3 font-display text-[1.1rem] font-bold">{block.text}</h3>;
  }
  if (block.type === "list") {
    return (
      <ul className="list-disc pl-5 space-y-1.5 marker:text-faint">
        {block.items.map((item, index) => (
          <li key={index}>
            <Highlight text={item} marks={marks} />
          </li>
        ))}
      </ul>
    );
  }
  return (
    <p>
      <Highlight text={block.text} marks={marks} />
    </p>
  );
}

function EditForm({ role, nameLabel, onSave, onCancel }) {
  const [title, setTitle] = useState(role.title);
  const [description, setDescription] = useState(role.description);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");

  const handleSubmit = async (event) => {
    event.preventDefault();
    setSaving(true);
    try {
      await onSave({ title, description });
    } catch (failure) {
      setError(errorMessage(failure));
      setSaving(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-5">
      <Field label={nameLabel} htmlFor="role-title">
        <Input id="role-title" value={title} onChange={(event) => setTitle(event.target.value)} />
      </Field>
      <Field
        label="Job description"
        htmlFor="role-description"
        error={error}
        hint="Put extras under a heading such as Nice to have, and they will count for less."
      >
        <Textarea
          id="role-description"
          value={description}
          onChange={(event) => setDescription(event.target.value)}
          className="min-h-56 sm:min-h-96"
        />
      </Field>
      <div className="flex gap-2">
        <Button
          type="submit"
          variant="primary"
          loading={saving}
          disabled={!title.trim() || !description.trim()}
        >
          {saving ? "Saving" : "Save"}
        </Button>
        <Button variant="ghost" onClick={onCancel} disabled={saving}>
          Cancel
        </Button>
      </div>
    </form>
  );
}
