-- Safe to run more than once, on an empty database or on an existing one.
-- Existing rows are kept; new columns are only added when missing.

CREATE TABLE IF NOT EXISTS users (
  id SERIAL PRIMARY KEY,
  name TEXT NOT NULL,
  email TEXT NOT NULL UNIQUE,
  password TEXT NOT NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS roles (
  id SERIAL PRIMARY KEY,
  user_id INTEGER NOT NULL REFERENCES users (id) ON DELETE CASCADE,
  title TEXT NOT NULL,
  description TEXT NOT NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS candidates (
  id SERIAL PRIMARY KEY,
  role_id INTEGER NOT NULL REFERENCES roles (id) ON DELETE CASCADE,
  filename TEXT NOT NULL,
  score INTEGER NOT NULL,
  matched_skills JSONB,
  missing_skills JSONB,
  all_candidate_skills JSONB,
  ai_summary TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- When the description last changed, to tell which scores are out of date.
ALTER TABLE roles ADD COLUMN IF NOT EXISTS description_changed_at TIMESTAMPTZ;

-- The recruiter's decision: new, shortlisted, maybe or rejected.
ALTER TABLE candidates ADD COLUMN IF NOT EXISTS status TEXT NOT NULL DEFAULT 'new';
ALTER TABLE candidates ADD COLUMN IF NOT EXISTS notes TEXT NOT NULL DEFAULT '';

-- Read from the resume.
ALTER TABLE candidates ADD COLUMN IF NOT EXISTS name TEXT;
ALTER TABLE candidates ADD COLUMN IF NOT EXISTS email TEXT;
ALTER TABLE candidates ADD COLUMN IF NOT EXISTS phone TEXT;
ALTER TABLE candidates ADD COLUMN IF NOT EXISTS years_experience REAL;
ALTER TABLE candidates ADD COLUMN IF NOT EXISTS resume_text TEXT;

-- How the score came about.
ALTER TABLE candidates ADD COLUMN IF NOT EXISTS matched_preferred JSONB;
ALTER TABLE candidates ADD COLUMN IF NOT EXISTS missing_preferred JSONB;
ALTER TABLE candidates ADD COLUMN IF NOT EXISTS evidence JSONB;
ALTER TABLE candidates ADD COLUMN IF NOT EXISTS breakdown JSONB;
ALTER TABLE candidates ADD COLUMN IF NOT EXISTS required_years INTEGER;
ALTER TABLE candidates ADD COLUMN IF NOT EXISTS summary_source TEXT;
ALTER TABLE candidates ADD COLUMN IF NOT EXISTS scored_at TIMESTAMPTZ NOT NULL DEFAULT NOW();

CREATE INDEX IF NOT EXISTS roles_user_id_idx ON roles (user_id);
CREATE INDEX IF NOT EXISTS candidates_role_id_idx ON candidates (role_id);
