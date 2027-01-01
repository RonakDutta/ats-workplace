import React, { useState } from "react";
import toast from "react-hot-toast";
import { Page, PageHeader } from "../components/Page";
import Button from "../components/ui/Button";
import Card from "../components/ui/Card";
import { Field, SecretInput } from "../components/ui/Field";
import Segmented from "../components/ui/Segmented";
import ThemeToggle from "../components/ui/ThemeToggle";
import useSignOut from "../hooks/useSignOut";
import { getUser } from "../lib/session";
import { getApiKey, getStrictness, looksLikeGeminiKey, setApiKey, setStrictness } from "../lib/settings";
import { STRICTNESS_PRESETS, describeStrictness } from "../lib/strictness";

export default function SettingsPage() {
  const signOut = useSignOut();
  const user = getUser();

  return (
    <Page narrow>
      <PageHeader title="Settings" intro="Scoring, key and theme are saved in this browser." />
      <div className="space-y-4">
        <Card title="Scoring" hint="What matters more when a resume is scored">
          <Strictness />
        </Card>
        <Card title="AI summaries" hint="Optional. Scores work without a key.">
          <GeminiKey />
        </Card>
        <Card title="Theme">
          <ThemeToggle />
        </Card>
        <Card title="Account">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="min-w-0">
              <p className="font-medium">{user?.name}</p>
              <p className="text-muted break-all">{user?.email}</p>
            </div>
            <Button onClick={signOut}>Sign out</Button>
          </div>
        </Card>
      </div>
    </Page>
  );
}

function Strictness() {
  const [value, setValue] = useState(getStrictness);
  const level = describeStrictness(value);

  const change = (name) => {
    const preset = STRICTNESS_PRESETS.find((item) => item.name === name);
    setValue(preset.value);
    setStrictness(preset.value);
  };

  return (
    <>
      <Segmented label="Scoring" value={level.name} onChange={change} options={STRICTNESS_PRESETS.map(({ name }) => ({ value: name, label: name }))} />
      <p className="mt-3 max-w-[60ch]">{level.detail}</p>
      <p className="mt-1 text-[13px] text-faint">Used for resumes you score from now on.</p>
    </>
  );
}

function GeminiKey() {
  const [saved, setSaved] = useState(getApiKey);
  const [value, setValue] = useState(saved);
  const [error, setError] = useState("");

  const save = (next) => {
    setApiKey(next);
    setSaved(next);
    setValue(next);
    setError("");
    toast.success(next ? "Key saved" : "Key removed");
  };

  const handleSubmit = (event) => {
    event.preventDefault();
    if (looksLikeGeminiKey(value)) save(value);
    else setError("That does not look like a whole key. Copy it again from Google AI Studio.");
  };

  return (
    <form onSubmit={handleSubmit} className="max-w-lg">
      <p className="mb-4 text-muted">
        With a Gemini key, each report opens with a short summary written from the resume. Without one, you get a
        plain summary of the skills found.{" "}
        <a href="https://aistudio.google.com/app/apikey" target="_blank" rel="noreferrer" className="link">
          Get a key from Google AI Studio
        </a>
      </p>
      <Field
        label="Gemini API key"
        htmlFor="api-key"
        error={error}
        hint="Kept in this browser and sent when you score. With a key, resume text goes to Google."
      >
        <SecretInput
          what="key"
          id="api-key"
          value={value}
          onChange={(event) => {
            setValue(event.target.value.trim());
            setError("");
          }}
          invalid={Boolean(error)}
          autoComplete="off"
          spellCheck="false"
        />
      </Field>
      <div className="flex gap-2 mt-4">
        <Button type="submit" variant="primary" disabled={!value || value === saved}>
          Save key
        </Button>
        {saved && (
          <Button variant="danger" onClick={() => save("")}>
            Remove
          </Button>
        )}
      </div>
    </form>
  );
}
