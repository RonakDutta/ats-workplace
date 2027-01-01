import React, { useCallback, useState } from "react";
import { X } from "lucide-react";
import Highlight from "../../components/Highlight";
import Button, { IconButton } from "../../components/ui/Button";
import Card from "../../components/ui/Card";
import { Field, Input, Textarea } from "../../components/ui/Field";
import Modal from "../../components/ui/Modal";
import { parseDescription } from "../../lib/jobDescription";
import { cn } from "../../lib/cn";
import { errorMessage } from "../../services/api";

/** About how many characters fit on a line beside a report, and how many lines fit before the card is cut. */
const LINE = 36;
const MAX_LINES = 16;

/**
 * The job description with its skills marked, see `Highlight`. `role` is a
 * recruiter's role or a seeker's job. Without `onSave` it cannot be edited.
 * `brief` is for beside a report: a long one shows its start and opens in full.
 */
export default function JobDescription({ role, marks, nameLabel = "Role name", onSave, disabled, brief }) {
  const [editing, setEditing] = useState(false);
  const [reading, setReading] = useState(false);
  const stopReading = useCallback(() => setReading(false), []);
  const cut = brief && countLines(role.description) > MAX_LINES;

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
        <>
          <div className={cn(cut && "max-h-80 overflow-hidden mask-b-from-60%")}>
            <Description text={role.description} marks={marks} />
          </div>
          {cut && (
            <Button className="w-full mt-3" onClick={() => setReading(true)}>
              Read the full post
            </Button>
          )}
        </>
      )}
      <Modal open={reading} onClose={stopReading} label={`Job description, ${role.title}`} className="sm:max-w-2xl!">
        <div className="sticky top-0 flex items-center justify-between gap-4 pl-5 sm:pl-7 pr-3 sm:pr-5 py-3 border-b border-line bg-sheet">
          <h2 className="min-w-0 text-[17px] font-semibold leading-snug break-words">{role.title}</h2>
          <IconButton icon={X} label="Close" onClick={stopReading} />
        </div>
        <div className="px-5 sm:px-7 pt-5 pb-7">
          <Description text={role.description} marks={marks} />
        </div>
      </Modal>
    </Card>
  );
}

function countLines(text) {
  return text.split("\n").reduce((sum, line) => sum + Math.ceil(line.trim().length / LINE), 0);
}

function Description({ text, marks }) {
  return (
    <div className="space-y-2.5 text-muted max-w-[72ch] break-words">
      {parseDescription(text).map((block, index) => (
        <Block key={index} block={block} marks={marks} />
      ))}
    </div>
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
