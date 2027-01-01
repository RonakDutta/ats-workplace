# ATS Workplace

See how well a resume fits a job, with the evidence behind every score.

It has two sides, and the switch at the top of the sidebar moves between them. Nothing is lost when switching.

**Personal**, for your own resume:

- **Score a resume**: pick or upload a resume, paste a job, get a score. The report shows what to fix first, every skill the job asks for and the line that proves it, and how your other resumes do for the same job. Upload an improved version and it shows how much the score changed.
- **My resumes**: up to ten, each with a health check that works before you have a job in mind.
- **Overview**: your average and how it moves over time, and a grid of every skill your jobs ask for against what your resume shows.

**Hiring**, for resumes you receive:

- **Roles**: add a job description and a pile of PDFs, and get a ranked list. Each role has its own charts.
- **Candidates**: read the report, then shortlist, set to maybe or reject, one person or many at once. Keep notes, compare up to three people, export to CSV.
- **Overview**: who to review next, a talent map of score against experience, where everyone stands and which skills are hardest to find.

`Ctrl K` (or `Cmd K`) finds any page, role, person, score or resume. With a candidate open, `J` and `K` go to the next and previous one, and `S`, `M` and `R` shortlist, set to maybe and reject.

## How it is built

```
client/       React, Vite and Tailwind
server/       Express and Postgres: accounts, roles, candidates, resumes and jobs
ml-service/   FastAPI: reads PDFs, finds skills and scores them
```

The browser only talks to `server`, and only `server` talks to `ml-service`.

`ml-service` is written to read like the Express server. Routes, controllers and services are in the same kind of folders, and a controller takes `req` and `res`. The small layer that makes this work is `ml-service/express.py`.

### How a score is made

1. The skills in the job description are sorted into must-have and nice-to-have. Anything under a heading such as "Nice to have" counts for less, and for "Jest or Cypress" either one is enough.
2. **Skills found** is the share of those skills that the resume names.
3. **Overall similarity** compares the meaning of the two texts with a small language model that runs inside the service.
4. The two are combined. The balance can be changed in settings.

A score is a starting point for reading a resume, not a decision about a person.

## Run it locally

You need Node 20.19 or newer (or 22.12 or newer), Python 3.11 and Postgres. Each part runs in its own terminal.

**1. ML service**, on port 8000. The first start downloads the language model.

```bash
cd ml-service
python -m venv .venv
source .venv/bin/activate
pip install -r requirements.txt
python main.py
```

**2. Server**, on port 5000. Fill in `.env` before you run the migration.

```bash
cd server
npm install
cp .env.example .env
npm run migrate
npm run dev
```

**3. Client**, on port 5173.

```bash
cd client
npm install
echo "VITE_API_URL=http://localhost:5000" > .env.local
npm run dev
```

## Settings

| Where | Name | What it is |
| --- | --- | --- |
| server | `DATABASE_URL` | Postgres connection string. Required. |
| server | `JWT_SECRET` | Long random text that signs sessions. Required. |
| server | `ML_SERVICE_URL` | Where the ML service runs. Default `http://localhost:8000`. |
| server | `PORT` | Default `5000`. |
| client | `VITE_API_URL` | Where the server runs. Read when the client is built. |
| ml-service | `GEMINI_MODEL` | Optional. The Gemini model to try first for summaries. |

AI summaries are optional. Each user can add their own Gemini key in settings, where it stays in their browser and is sent along when they score. With a key, the text of the resume and the job goes to Google. Without one, everything works and the summary is a plain sentence about the skills found.

## Tests

```bash
cd ml-service && pip install -r requirements-dev.txt && python -m pytest
```

The server tests need a local Postgres database with a name ending in `_test`, because they drop and rebuild every table in it.

```bash
cd server && TEST_DATABASE_URL=postgresql://user:password@localhost:5432/ats_test npm test
```

```bash
cd client && npm run lint && npm run build
```

## Deploying

1. Back up the database, then run `npm run migrate` in `server` with the production `DATABASE_URL`. It moves each job seeker's resume into the new list of resumes, keeps every row, and is safe to run again.
2. Deploy `ml-service` (there is a `Dockerfile`, on port 7860), then `server`, then `client`. The three depend on each other, so release them together.

## Privacy

The text of a resume is stored in the database, so it can be scored again without a new upload. The PDF itself is not kept. Deleting a candidate, a role or a job seeker's resume deletes that text too.
