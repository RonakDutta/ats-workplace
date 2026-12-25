import { after, before, test } from "node:test";
import assert from "node:assert/strict";
import { close, createUser, migrate, ml, pool, request, resumeForm } from "./setup.js";

const ROLE = { title: "Frontend Engineer", description: "React and GraphQL" };

let owner;
let stranger;
let role;
let candidate;

before(async () => {
  // The tables as they were before this version, with a row already in them.
  await pool.query(`
    DROP TABLE IF EXISTS job_scores, jobs, resumes, candidates, roles, users;
    CREATE TABLE users (id UUID PRIMARY KEY DEFAULT gen_random_uuid(), name TEXT, email TEXT UNIQUE, password TEXT);
    CREATE TABLE roles (id UUID PRIMARY KEY DEFAULT gen_random_uuid(), title TEXT, description TEXT,
      user_id UUID REFERENCES users (id), created_at TIMESTAMP DEFAULT NOW());
    CREATE TABLE candidates (id UUID PRIMARY KEY DEFAULT gen_random_uuid(), role_id UUID REFERENCES roles (id),
      filename TEXT, score INTEGER, matched_skills JSONB, missing_skills JSONB,
      all_candidate_skills JSONB, ai_summary TEXT, created_at TIMESTAMP DEFAULT NOW());
  `);
  await migrate();
  await migrate();

  owner = await createUser();
  stranger = await createUser();
  role = (await request("POST", "/roles", { token: owner.token, body: ROLE })).body;
  const analyzed = await request("POST", "/analyze", {
    token: owner.token,
    form: resumeForm(role.id, ["Zoë Lee.pdf"], ["scan.pdf", "unreadable"]),
  });
  candidate = analyzed.body.candidates[0];
  assert.deepEqual(analyzed.body.failed, [
    { filename: "scan.pdf", reason: "No text could be read from this PDF." },
  ]);
});

after(close);

test("signup checks its fields and login needs the right password", async () => {
  const signup = (body) =>
    request("POST", "/auth/signup", { body: { account_type: "recruiter", ...body } });
  assert.equal((await signup({ name: "A", email: "nope", password: "secret1" })).status, 400);
  assert.equal((await signup({ name: "A", email: "a@example.com", password: "123" })).status, 400);
  assert.equal((await signup({})).status, 400);
  assert.equal(
    (await signup({ name: "A", email: "a@example.com", password: "secret1", account_type: "admin" })).status,
    400,
  );
  assert.equal(
    (await signup({ name: "A", email: owner.email.toUpperCase(), password: "secret1" })).body.error,
    "User already exists.",
  );

  const login = (password) =>
    request("POST", "/auth/login", { body: { email: owner.email, password } });
  const good = await login("secret1");
  assert.equal(good.status, 200);
  assert.equal(good.body.user.password, undefined);
  assert.equal((await login("wrong")).status, 400);
});

test("every other route needs a valid token", async () => {
  for (const path of ["/roles", "/candidates", "/metrics", "/jobs", "/resumes"]) {
    assert.equal((await request("GET", path)).status, 401);
  }
  assert.equal((await request("POST", "/analyze", { form: resumeForm(role.id, ["a.pdf"]) })).status, 401);
  assert.equal((await request("GET", "/roles", { token: "forged" })).status, 401);
});

test("another user cannot see or change anything", async () => {
  const { token } = stranger;
  const attempts = [
    ["GET", `/roles/${role.id}`],
    ["PUT", `/roles/${role.id}`, { body: ROLE }],
    ["PATCH", `/roles/${role.id}`, { body: { title: "Mine" } }],
    ["DELETE", `/roles/${role.id}`],
    ["PATCH", `/candidates/${candidate.id}`, { body: { status: "rejected" } }],
    ["DELETE", `/candidates/${candidate.id}`],
    ["POST", `/candidates/${candidate.id}/rescore`, { body: {} }],
    ["POST", "/analyze", { form: resumeForm(role.id, ["a.pdf"]) }],
  ];
  for (const [method, path, options] of attempts) {
    assert.equal((await request(method, path, { token, ...options })).status, 404, `${method} ${path}`);
  }
  assert.deepEqual((await request("GET", "/candidates", { token })).body, []);
  assert.equal((await request("GET", `/roles/${role.id}`, { token: owner.token })).body.candidates.length, 1);
});

test("a saved candidate has its details but not the resume text", () => {
  assert.equal(candidate.filename, "Zoë Lee.pdf");
  assert.equal(candidate.name, "Zoë Lee");
  assert.equal(candidate.years_experience, 4.5);
  assert.equal(candidate.status, "new");
  assert.equal(candidate.can_rescore, true);
  assert.equal(candidate.resume_text, undefined);
});

test("status and notes are saved separately", async () => {
  const patch = (body) =>
    request("PATCH", `/candidates/${candidate.id}`, { token: owner.token, body });
  await patch({ status: "shortlisted" });
  const updated = await patch({ notes: "Call on Monday" });
  assert.equal(updated.body.status, "shortlisted");
  assert.equal(updated.body.notes, "Call on Monday");
  assert.equal((await patch({ notes: "" })).body.notes, "");
  assert.equal((await patch({ status: "hired" })).status, 400);
});

test("editing the description marks scores as outdated until they are re-scored", async () => {
  const { token } = owner;
  const read = async () => (await request("GET", `/roles/${role.id}`, { token })).body.candidates[0];

  await request("PUT", `/roles/${role.id}`, { token, body: { ...ROLE, title: "Renamed" } });
  assert.equal((await read()).is_outdated, false);

  await request("PUT", `/roles/${role.id}`, { token, body: { ...ROLE, description: "Vue only" } });
  assert.equal((await read()).is_outdated, true);

  ml.score = 35;
  const rescored = await request("POST", `/candidates/${candidate.id}/rescore`, { token, body: {} });
  assert.equal(rescored.body.score, 35);
  assert.equal(rescored.body.is_outdated, false);
  assert.equal(rescored.body.status, "shortlisted");
  assert.match(ml.requests.at(-1), /Vue only/);
  assert.match(ml.requests.at(-1), /Built a dashboard in React/);
});

test("roles come with counts and metrics add up", async () => {
  const { token } = owner;
  const roles = (await request("GET", "/roles", { token })).body;
  assert.equal(roles[0].candidate_count, 1);
  assert.equal(roles[0].shortlisted_count, 1);
  assert.equal(roles[0].maybe_count, 0);
  assert.equal(roles[0].rejected_count, 0);
  assert.equal(roles[0].average_score, 35);

  const { totals, skillGaps, perDay } = (await request("GET", "/metrics", { token })).body;
  assert.equal(totals.candidates, 1);
  assert.equal(totals.weak, 1);
  assert.deepEqual(skillGaps, [{ skill: "GraphQL", missing: 1, asked: 1 }]);
  assert.equal(perDay[0].count, 1);

  const empty = (await request("GET", "/metrics", { token: stranger.token })).body;
  assert.equal(empty.totals.candidates, 0);
});

test("bad uploads and ids get a clear answer", async () => {
  const { token } = owner;
  const text = await request("POST", "/analyze", {
    token,
    form: resumeForm(role.id, ["notes.txt", "hi", "text/plain"]),
  });
  assert.deepEqual(text, { status: 400, body: { error: "Only PDF files are allowed." } });

  const big = await request("POST", "/analyze", {
    token,
    form: resumeForm(role.id, ["big.pdf", "x".repeat(11 * 1024 * 1024)]),
  });
  assert.equal(big.body.error, "Each resume can be up to 10 MB.");
  assert.equal((await request("GET", "/roles/abc", { token })).status, 404);
  assert.equal((await request("POST", "/roles", { token, body: { title: " " } })).status, 400);
});

test("renaming a role keeps its description and its scores", async () => {
  const { token } = owner;
  const before = (await request("GET", `/roles/${role.id}`, { token })).body;
  const renamed = await request("PATCH", `/roles/${role.id}`, { token, body: { title: " UI Engineer " } });
  assert.equal(renamed.body.title, "UI Engineer");
  assert.equal(renamed.body.description, before.role.description);
  assert.equal(renamed.body.description_changed_at, before.role.description_changed_at);
  assert.equal((await request("PATCH", `/roles/${role.id}`, { token, body: { title: " " } })).status, 400);
});

test("deleting a role deletes its candidates", async () => {
  const { token } = owner;
  assert.equal((await request("DELETE", `/roles/${role.id}`, { token })).status, 200);
  assert.deepEqual((await request("GET", "/candidates", { token })).body, []);
});
