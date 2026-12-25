import { after, before, test } from "node:test";
import assert from "node:assert/strict";
import { close, createUser, migrate, ml, pool, request } from "./setup.js";

const JOB = { title: "Frontend Engineer", description: "React and GraphQL" };
const MISSING_ID = "00000000-0000-0000-0000-000000000000";

let token;
let stranger;
let frontend;
let general;
let job;

const upload = (method, path, name, { content = "%PDF fake", type = "application/pdf", as } = {}) => {
  const form = new FormData();
  if (as) form.append("name", as);
  form.append("resume", new Blob([content], { type }), name);
  return request(method, path, { token, form });
};
const add = (name, options) => upload("POST", "/resumes", name, options);
const check = (resume, score) => {
  ml.score = score;
  return request("POST", `/jobs/${job.id}/check`, { token, body: { resume_id: resume.id } });
};
const patch = async (body) => (await request("PATCH", `/jobs/${job.id}`, { token, body })).body;
const load = async () => (await request("GET", `/jobs/${job.id}`, { token })).body;

before(async () => {
  await pool.query("DROP TABLE IF EXISTS job_scores, jobs, resumes, candidates, roles, users");
  await migrate();
  token = (await createUser("seeker")).token;
  stranger = (await createUser("seeker")).token;
});

after(close);

test("resumes are named, listed without their full text, and bad files are refused", async () => {
  assert.deepEqual((await request("GET", "/resumes", { token })).body, []);
  assert.equal((await add("scan.pdf", { content: "unreadable" })).status, 400);
  assert.equal((await add("notes.txt", { type: "text/plain" })).status, 400);
  assert.equal((await request("POST", "/resumes", { token, form: new FormData() })).status, 400);

  const first = await add("Zoë.pdf");
  assert.equal(first.status, 201);
  frontend = first.body;
  general = (await add("general.pdf", { as: "General" })).body;
  assert.deepEqual([frontend.name, frontend.filename, general.name], ["Zoë", "Zoë.pdf", "General"]);
  assert.deepEqual(frontend.skills, ["React"]);
  assert.equal(frontend.profile.name, "Zoë Lee");
  assert.equal(frontend.resume_text, undefined);

  const list = (await request("GET", "/resumes", { token })).body;
  assert.deepEqual(list.map(({ id }) => id), [frontend.id, general.id]);
  const full = (await request("GET", `/resumes/${frontend.id}`, { token })).body;
  assert.match(full.resume_text, /Built a dashboard/);
  assert.equal(full.user_id, undefined);
});

test("a resume can be renamed", async () => {
  const rename = (name) => request("PATCH", `/resumes/${frontend.id}`, { token, body: { name } });
  assert.equal((await rename(" Frontend ")).body.name, "Frontend");
  assert.equal((await rename(" ")).status, 400);
  assert.equal((await rename("x".repeat(81))).status, 400);
});

test("a saved job has no score until a resume is checked against it", async () => {
  const created = await request("POST", "/jobs", { token, body: JOB });
  job = created.body;
  assert.equal(created.status, 201);
  assert.deepEqual([job.score, job.resume_id, job.stage, job.is_picked], [null, null, "saved", false]);
  assert.deepEqual(job.scores.map(({ score, needs_check }) => [score, needs_check]), [[null, true], [null, true]]);
  assert.equal((await request("POST", "/jobs", { token, body: { title: "x" } })).status, 400);
});

test("every resume gets its own score and the best one is used", async () => {
  await check(general, 40);
  const { body } = await check(frontend, 60);
  assert.deepEqual([body.score, body.resume_id, body.resume_name, body.is_picked], [60, frontend.id, "Frontend", false]);
  assert.deepEqual(body.scores.map(({ resume_name, score }) => [resume_name, score]), [["Frontend", 60], ["General", 40]]);
  assert.equal(body.tips.length, 1);
  assert.equal(body.resume_text, undefined);
  assert.match(ml.requests.at(-1), /name="reader"\s+candidate/);
  assert.equal((await check({ id: MISSING_ID }, 1)).status, 404);
  assert.equal((await check({}, 1)).status, 404);
});

test("another resume can be picked, and the pick survives other changes", async () => {
  assert.equal((await patch({ resume_id: general.id })).score, 40);
  const moved = await patch({ stage: "applied" });
  assert.deepEqual([moved.stage, moved.score, moved.is_picked], ["applied", 40, true]);
  assert.equal((await patch({ resume_id: null })).score, 60);
  assert.equal((await request("PATCH", `/jobs/${job.id}`, { token, body: { stage: "hired" } })).status, 400);
  assert.equal((await request("PATCH", `/jobs/${job.id}`, { token, body: { resume_id: MISSING_ID } })).status, 404);
});

test("a new version of a resume marks only its own scores, and checking again shows the change", async () => {
  await upload("PUT", `/resumes/${frontend.id}/file`, "better.pdf");
  assert.deepEqual((await load()).scores.map(({ needs_check }) => needs_check), [true, false]);

  const { body } = await check(frontend, 75);
  assert.deepEqual([body.score, body.previous_score], [75, 60]);
  assert.deepEqual(body.scores.map(({ needs_check }) => needs_check), [false, false]);
});

test("renaming a job keeps its scores, a new description makes them out of date", async () => {
  const renamed = await patch({ title: "Renamed" });
  assert.deepEqual([renamed.title, renamed.score, renamed.scores[0].needs_check], ["Renamed", 75, false]);

  const changed = await patch({ description: "Rust" });
  assert.deepEqual(changed.scores.map(({ needs_check }) => needs_check), [true, true]);
  const { body } = await check(frontend, 20);
  assert.equal(body.scores.find(({ resume_id }) => resume_id === frontend.id).score, 20);
  assert.equal((await patch({ resume_id: frontend.id })).previous_score, null);
});

test("another user cannot see or change anything", async () => {
  const attempts = [
    ["GET", `/jobs/${job.id}`],
    ["PATCH", `/jobs/${job.id}`, { title: "Mine" }],
    ["DELETE", `/jobs/${job.id}`],
    ["POST", `/jobs/${job.id}/check`, { resume_id: frontend.id }],
    ["GET", `/resumes/${frontend.id}`],
    ["PATCH", `/resumes/${frontend.id}`, { name: "Mine" }],
    ["PUT", `/resumes/${frontend.id}/file`],
    ["DELETE", `/resumes/${frontend.id}`],
  ];
  for (const [method, path, body] of attempts) {
    assert.equal((await request(method, path, { token: stranger, body })).status, 404, `${method} ${path}`);
  }
  assert.deepEqual((await request("GET", "/jobs", { token: stranger })).body, []);
  assert.deepEqual((await request("GET", "/resumes", { token: stranger })).body, []);

  // Someone else's resume cannot be used for a job of your own either.
  const own = (await request("POST", "/jobs", { token: stranger, body: JOB })).body;
  const borrow = { token: stranger, body: { resume_id: frontend.id } };
  assert.equal((await request("POST", `/jobs/${own.id}/check`, borrow)).status, 404);
  assert.equal((await request("PATCH", `/jobs/${own.id}`, borrow)).status, 404);
});

test("the account can switch sides and keeps its data", async () => {
  const change = (account_type) => request("PATCH", "/account", { token, body: { account_type } });
  assert.equal((await change("recruiter")).body.account_type, "recruiter");
  assert.equal((await change("nobody")).status, 400);
  assert.equal((await change("seeker")).body.password, undefined);
  assert.equal((await request("GET", "/jobs", { token })).body.length, 1);
});

test("deleting a resume keeps the job and falls back to the next best score", async () => {
  await request("DELETE", `/resumes/${frontend.id}`, { token });
  const fallback = await load();
  assert.deepEqual([fallback.resume_id, fallback.score, fallback.is_picked], [general.id, 40, false]);

  await request("DELETE", `/resumes/${general.id}`, { token });
  const empty = await load();
  assert.deepEqual([empty.score, empty.stage, empty.scores], [null, "applied", []]);
});

test("there is a limit on how many resumes can be kept", async () => {
  for (let index = 0; index < 10; index += 1) assert.equal((await add(`${index}.pdf`)).status, 201);
  assert.match((await add("one-more.pdf")).body.error, /up to 10 resumes/);
});

test("a database from the one-resume version keeps its resume, jobs and scores", async () => {
  await pool.query(`
    DROP TABLE job_scores, jobs, resumes;
    CREATE TABLE resumes (user_id UUID PRIMARY KEY REFERENCES users (id) ON DELETE CASCADE, filename TEXT NOT NULL,
      resume_text TEXT NOT NULL, skills JSONB NOT NULL, profile JSONB NOT NULL,
      updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW());
    CREATE TABLE jobs (id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
      user_id UUID NOT NULL REFERENCES users (id) ON DELETE CASCADE, title TEXT NOT NULL, description TEXT NOT NULL,
      score INTEGER NOT NULL, previous_score INTEGER, result JSONB NOT NULL, checked_at TIMESTAMPTZ NOT NULL,
      created_at TIMESTAMPTZ NOT NULL DEFAULT NOW());
    INSERT INTO resumes (user_id, filename, resume_text, skills, profile)
      SELECT id, 'My CV.PDF', 'React', '["React"]', '{}' FROM users;
    INSERT INTO jobs (user_id, title, description, score, previous_score, result, checked_at)
      SELECT id, 'Old job', 'React', 64, 50, '{"tips": [], "matched_skills": ["React"]}', NOW() FROM users;
  `);
  await migrate();
  await migrate();

  const [resume] = (await request("GET", "/resumes", { token })).body;
  assert.equal(resume.name, "My CV");
  const [old] = (await request("GET", "/jobs", { token })).body;
  assert.deepEqual([old.score, old.previous_score, old.resume_id, old.stage], [64, 50, resume.id, "saved"]);
  assert.deepEqual(old.matched_skills, ["React"]);

  // Running it again later must not bring a deleted score back, and new jobs still save.
  await request("DELETE", `/resumes/${resume.id}`, { token });
  await add("new.pdf");
  await migrate();
  assert.equal((await request("GET", "/jobs", { token })).body[0].score, null);
  assert.equal((await request("POST", "/jobs", { token, body: JOB })).status, 201);
});
