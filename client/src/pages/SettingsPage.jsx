import React, { useState } from "react";
import toast from "react-hot-toast";
import Card from "../components/Card";
import { Columns, Page, PageHeader } from "../components/Page";
import Button from "../components/ui/Button";
import { Field, SecretInput } from "../components/ui/Field";
import Segmented from "../components/ui/Segmented";
import ThemeToggle from "../components/ui/ThemeToggle";
import useSignOut from "../hooks/useSignOut";
import AccountTypePicker from "../features/account/AccountTypePicker";
import { getAccountType, getToken, getUser, setSession } from "../lib/session";
import { changeAccountType, errorMessage } from "../services/api";
import { getApiKey, getStrictness, looksLikeGeminiKey, setApiKey, setStrictness } from "../lib/settings";
import { STRICTNESS_PRESETS, describeStrictness } from "../lib/strictness";

export default function SettingsPage() {
  const signOut = useSignOut();
  const user = getUser();

  return (
    <Page>
      <PageHeader title="Settings" intro="Scoring, key and appearance are saved in this browser." />
      <Columns
        side={
          <>
            <Card title="Using it for" hint="Nothing you saved is lost when you switch">
              <AccountType />
            </Card>
            <Card title="Appearance">
              <ThemeToggle />
            </Card>
            <Card title="Account">
              <p className="font-semibold">{user?.name}</p>
              <p className="text-muted break-all">{user?.email}</p>
              <Button onClick={signOut} className="mt-5">
                Sign out
              </Button>
            </Card>
          </>
        }
      >
        <Card title="Scoring" hint="What matters more when a resume is scored">
          <Strictness />
        </Card>
        <Card title="AI summaries" hint="Optional. Scores work without a key.">
          <GeminiKey />
        </Card>
      </Columns>
    </Page>
  );
}

function AccountType() {
  const [saving, setSaving] = useState(false);

  const change = async (type) => {
    setSaving(true);
    try {
      setSession(getToken(), await changeAccountType(type));
      // The menu and home page depend on this, so start again from the home page.
      window.location.assign("/");
    } catch (error) {
      toast.error(errorMessage(error));
      setSaving(false);
    }
  };

  return <AccountTypePicker value={getAccountType()} onChange={change} disabled={saving} stacked />;
}

function Strictness() {
  const [value, setValue] = useState(getStrictness);
  const level = describeStrictness(value);

  const change = (next) => {
    setValue(next);
    setStrictness(next);
  };

  return (
    <>
      <Segmented
        label="Scoring preset"
        value={level.name}
        onChange={(name) => change(STRICTNESS_PRESETS.find((preset) => preset.name === name).value)}
        options={STRICTNESS_PRESETS.map(({ name }) => ({ value: name, label: name }))}
      />
      <p className="mt-3 text-muted max-w-[56ch]">{level.detail}</p>

      <div className="mt-6 max-w-md">
        <input
          type="range"
          min="0"
          max="100"
          step="5"
          value={value}
          onChange={(event) => change(Number(event.target.value))}
          aria-label="Share of the score that comes from skills"
          aria-valuetext={`${value} percent skills`}
          className="w-full accent-accent cursor-pointer"
        />
        <div className="flex justify-between text-[15px] tabular-nums">
          <span>Skills {value}%</span>
          <span>Similarity {100 - value}%</span>
        </div>
      </div>
      <p className="mt-4 text-[14px] text-faint">Used for resumes you score from now on.</p>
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
      <p className="mb-5 text-muted">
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
