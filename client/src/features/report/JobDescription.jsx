import React, { useState } from "react";
import Highlight from "../../components/Highlight";
import Button from "../../components/ui/Button";
import Card from "../../components/ui/Card";
import { Field, Input, Textarea } from "../../components/ui/Field";
import { parseDescription } from "../../lib/jobDescription";
import { errorMessage } from "../../services/api";

/**
 * The job description with its skills marked, see `Highlight`. `role` is a
 * recruiter's role or a seeker's job. Without `onSave` it cannot be edited.
 */
export default function JobDescription({ role, marks, nameLabel = "Role name", onSave, disabled }) {
  const [editing, setEditing] = useState(false);

  return (
    <Card
      title="Job description"
      className="print:hidden"
      aside={
        onSave &&
        !editing && (
          <Button size="sm" onClick={() => setEditing(true)} disabled={disabled}>
            Edit
          </Button>
        )
      }
    >
      {editing ? (
        <EditForm
          role={role}
          nameLabel={nameLabel}
          onCancel={() => setEditing(false)}
          onSave={async (changes) => {
            await onSave(changes);
            setEditing(false);
          }}
        />
      ) : (
        <div className="space-y-2.5 text-muted max-w-[72ch] break-words">
          {parseDescription(role.description).map((block, index) => (
            <Block key={index} block={block} marks={marks} />
          ))}
        </div>
      )}
    </Card>
  );
}

function Block({ block, marks }) {
  if (block.type === "heading") return <h3 className="pt-2 first:pt-0 font-semibold text-ink">{block.text}</h3>;
  if (block.type === "list") {
    return (
      <ul className="list-disc pl-5 space-y-1 marker:text-faint">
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
    <form onSubmit={handleSubmit} className="space-y-4">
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
          className="min-h-56 sm:min-h-80"
        />
      </Field>
      <div className="flex gap-2">
        <Button type="submit" variant="primary" loading={saving} disabled={!title.trim() || !description.trim()}>
          {saving ? "Saving" : "Save"}
        </Button>
        <Button variant="ghost" onClick={onCancel} disabled={saving}>
          Cancel
        </Button>
      </div>
    </form>
  );
}
