-- Safe to run more than once, on an empty database or on an existing one.
-- Existing rows are kept; new columns are only added when missing.

CREATE TABLE IF NOT EXISTS users (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  name TEXT NOT NULL,
  email TEXT NOT NULL UNIQUE,
  password TEXT NOT NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS roles (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES users (id) ON DELETE CASCADE,
  title TEXT NOT NULL,
  description TEXT NOT NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS candidates (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  role_id UUID NOT NULL REFERENCES roles (id) ON DELETE CASCADE,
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

-- Who the account is for: a recruiter, or a seeker checking their own resume.
-- Accounts from before this column existed are recruiters.
ALTER TABLE users ADD COLUMN IF NOT EXISTS account_type TEXT NOT NULL DEFAULT 'recruiter';

-- A job seeker's resumes, for example one for frontend jobs and one for data jobs.
CREATE TABLE IF NOT EXISTS resumes (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES users (id) ON DELETE CASCADE,
  name TEXT NOT NULL,
  filename TEXT NOT NULL,
  resume_text TEXT NOT NULL,
  skills JSONB NOT NULL,
  profile JSONB NOT NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- Jobs a seeker is interested in, and how far they got with each one.
CREATE TABLE IF NOT EXISTS jobs (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES users (id) ON DELETE CASCADE,
  title TEXT NOT NULL,
  description TEXT NOT NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- An earlier version kept one resume per user. On those databases, once, the
-- resume gets an id and a name.
DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM information_schema.columns
    WHERE table_schema = current_schema() AND table_name = 'resumes' AND column_name = 'id'
  ) THEN
    ALTER TABLE resumes DROP CONSTRAINT resumes_pkey;
    ALTER TABLE resumes ADD COLUMN id UUID PRIMARY KEY DEFAULT gen_random_uuid();
    ALTER TABLE resumes ADD COLUMN name TEXT;
    ALTER TABLE resumes ADD COLUMN created_at TIMESTAMPTZ NOT NULL DEFAULT NOW();
    UPDATE resumes
    SET name = COALESCE(NULLIF(regexp_replace(filename, '\.pdf$', '', 'i'), ''), 'My resume'),
        created_at = updated_at;
    ALTER TABLE resumes ALTER COLUMN name SET NOT NULL;
  END IF;
END $$;

-- How well one resume fits one job. `result` is the full report.
CREATE TABLE IF NOT EXISTS job_scores (
  job_id UUID NOT NULL REFERENCES jobs (id) ON DELETE CASCADE,
  resume_id UUID NOT NULL REFERENCES resumes (id) ON DELETE CASCADE,
  score INTEGER NOT NULL,
  previous_score INTEGER,
  result JSONB NOT NULL,
  checked_at TIMESTAMPTZ NOT NULL,
  PRIMARY KEY (job_id, resume_id)
);

-- That version also kept the score on the job itself. Once, those scores are
-- copied to job_scores. The old columns stay on jobs, but nothing uses them.
DO $$
BEGIN
  IF EXISTS (
    SELECT 1 FROM information_schema.columns
    WHERE table_schema = current_schema() AND table_name = 'jobs' AND column_name = 'score'
      AND is_nullable = 'NO'
  ) THEN
    INSERT INTO job_scores (job_id, resume_id, score, previous_score, result, checked_at)
    SELECT jobs.id, resumes.id, jobs.score, jobs.previous_score, jobs.result, jobs.checked_at
    FROM jobs JOIN resumes ON resumes.user_id = jobs.user_id;
    ALTER TABLE jobs ALTER COLUMN score DROP NOT NULL;
    ALTER TABLE jobs ALTER COLUMN result DROP NOT NULL;
    ALTER TABLE jobs ALTER COLUMN checked_at DROP NOT NULL;
  END IF;
END $$;

-- How far the application got: saved, applied, interview, offer or rejected.
ALTER TABLE jobs ADD COLUMN IF NOT EXISTS stage TEXT NOT NULL DEFAULT 'saved';
-- The resume picked for this job. Empty means the one with the best score.
ALTER TABLE jobs ADD COLUMN IF NOT EXISTS resume_id UUID REFERENCES resumes (id) ON DELETE SET NULL;
-- When the description last changed, to tell which scores are out of date.
ALTER TABLE jobs ADD COLUMN IF NOT EXISTS description_changed_at TIMESTAMPTZ;

CREATE INDEX IF NOT EXISTS jobs_user_id_idx ON jobs (user_id);
CREATE INDEX IF NOT EXISTS resumes_user_id_idx ON resumes (user_id);
CREATE INDEX IF NOT EXISTS job_scores_resume_id_idx ON job_scores (resume_id);
