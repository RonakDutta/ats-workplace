import { after, before, test } from "node:test";
import assert from "node:assert/strict";
import { close, createUser, migrate, ml, pool, request } from "./setup.js";

const JOB = { title: "Frontend Engineer", description: "React and GraphQL" };

let token;
let stranger;
let job;

const upload = (name, content = "%PDF fake", type = "application/pdf") => {
  const form = new FormData();
  form.append("resume", new Blob([content], { type }), name);
  return request("PUT", "/resume", { token, form });
};

before(async () => {
  await pool.query("DROP TABLE IF EXISTS jobs, resumes, candidates, roles, users");
  await migrate();
  token = (await createUser("seeker")).token;
  stranger = (await createUser("seeker")).token;
});

after(close);

test("a job needs a resume first, and an unreadable one is refused", async () => {
  assert.equal((await request("GET", "/resume", { token })).body, null);
  const early = await request("POST", "/jobs", { token, body: JOB });
  assert.deepEqual(early, { status: 400, body: { error: "Upload your resume first." } });
  assert.equal((await upload("scan.pdf", "unreadable")).status, 400);
  assert.equal((await upload("notes.txt", "hi", "text/plain")).status, 400);
  assert.equal((await request("PUT", "/resume", { token, form: new FormData() })).status, 400);
});

test("a resume is saved without sending its text back", async () => {
  const { body } = await upload("Zoë.pdf");
  assert.equal(body.filename, "Zoë.pdf");
  assert.deepEqual(body.skills, ["React"]);
  assert.equal(body.profile.name, "Zoë Lee");
  assert.equal(body.resume_text, undefined);
});

test("a job is scored with wording for the candidate", async () => {
  ml.score = 60;
  const created = await request("POST", "/jobs", { token, body: JOB });
  job = created.body;
  assert.equal(created.status, 201);
  assert.equal(job.score, 60);
  assert.equal(job.tips.length, 1);
  assert.equal(job.is_outdated, false);
  assert.equal(job.resume_text, undefined);
  assert.equal(job.user_id, undefined);
  assert.match(ml.requests.at(-1), /name="reader"\s+candidate/);
  assert.equal((await request("POST", "/jobs", { token, body: { title: "x" } })).status, 400);
});

test("a new resume marks jobs as outdated, and checking again shows the change", async () => {
  await upload("better.pdf");
  assert.equal((await request("GET", "/jobs", { token })).body[0].is_outdated, true);

  ml.score = 75;
  const { body } = await request("POST", `/jobs/${job.id}/recheck`, { token, body: {} });
  assert.equal(body.score, 75);
  assert.equal(body.previous_score, 60);
  assert.equal(body.is_outdated, false);
});

test("renaming keeps the score, a new description replaces it", async () => {
  const put = async (body) => (await request("PUT", `/jobs/${job.id}`, { token, body })).body;
  ml.score = 20;
  const renamed = await put({ ...JOB, title: "Renamed" });
  assert.deepEqual([renamed.title, renamed.score, renamed.previous_score], ["Renamed", 75, 60]);

  const changed = await put({ ...JOB, description: "Rust" });
  assert.deepEqual([changed.score, changed.previous_score], [20, null]);
});

test("another user cannot see or change a job", async () => {
  const attempts = [
    ["GET", `/jobs/${job.id}`],
    ["PUT", `/jobs/${job.id}`, JOB],
    ["DELETE", `/jobs/${job.id}`],
    ["POST", `/jobs/${job.id}/recheck`, {}],
  ];
  for (const [method, path, body] of attempts) {
    assert.equal((await request(method, path, { token: stranger, body })).status, 404, `${method} ${path}`);
  }
  assert.deepEqual((await request("GET", "/jobs", { token: stranger })).body, []);
  assert.equal((await request("GET", "/resume", { token: stranger })).body, null);
});

test("the account can switch sides and keeps its data", async () => {
  const change = (account_type) => request("PATCH", "/account", { token, body: { account_type } });
  assert.equal((await change("recruiter")).body.account_type, "recruiter");
  assert.equal((await change("nobody")).status, 400);
  assert.equal((await change("seeker")).body.password, undefined);
  assert.equal((await request("GET", "/jobs", { token })).body.length, 1);
});

test("deleting the resume deletes its reports", async () => {
  await request("DELETE", "/resume", { token });
  assert.equal((await request("GET", "/resume", { token })).body, null);
  assert.equal((await pool.query("SELECT * FROM jobs")).rows.length, 0);
});
