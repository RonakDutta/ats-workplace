import http from "node:http";
import { readFile } from "node:fs/promises";

// Tests drop and rebuild every table, so they only run against a local database
// whose name ends in _test.
const url = process.env.TEST_DATABASE_URL || "postgresql://ats:ats@localhost:5432/ats_test";
if (!/@(localhost|127\.0\.0\.1)[:/].*_test$/.test(url)) {
  throw new Error("TEST_DATABASE_URL must be a local database with a name ending in _test.");
}
process.env.DATABASE_URL = url;
process.env.JWT_SECRET = "test-secret";

/** Stands in for the ML service. Resumes containing "unreadable" are refused. */
export const ml = { score: 70, requests: [] };
const mlServer = http.createServer(async (req, res) => {
  let body = "";
  for await (const chunk of req) body += chunk;
  ml.requests.push(body);

  const refused = body.includes("unreadable");
  res.writeHead(refused ? 400 : 200, { "Content-Type": "application/json" });
  res.end(
    JSON.stringify(
      refused
        ? { detail: "No text could be read from this PDF." }
        : {
            score: ml.score,
            skills: ["React"],
            tips: [{ title: "Mention GraphQL", detail: "The job asks for it." }],
            matched_skills: ["React"],
            missing_skills: ["GraphQL"],
            matched_preferred: [],
            missing_preferred: ["Docker"],
            all_candidate_skills: ["React"],
            evidence: [{ skill: "React", quote: "Built a dashboard in React" }],
            breakdown: { keyword_score: 50, semantic_score: 90, keyword_weight: 0.5 },
            profile: { name: "Zoë Lee", email: "zoe@example.com", phone: null, years_experience: 4.5 },
            required_years: 3,
            ai_summary: "Covers React.",
            summary_source: "basic",
            resume_text: "Zoë Lee. Built a dashboard in React",
          },
    ),
  );
});
await new Promise((resolve) => mlServer.listen(0, resolve));
process.env.ML_SERVICE_URL = `http://localhost:${mlServer.address().port}`;

// Imported late, because they read the settings above when they load.
const { default: app } = await import("../app.js");
export const { default: pool } = await import("../config/db.js");

export const migrate = async () => {
  await pool.query(await readFile(new URL("../db/schema.sql", import.meta.url), "utf8"));
};

const server = app.listen(0);

export const request = async (method, path, { token, body, form } = {}) => {
  const response = await fetch(`http://localhost:${server.address().port}/api${path}`, {
    method,
    headers: {
      ...(token && { Authorization: `Bearer ${token}` }),
      ...(body && { "Content-Type": "application/json" }),
    },
    body: form ?? (body && JSON.stringify(body)),
  });
  return { status: response.status, body: await response.json() };
};

let users = 0;
export const createUser = async (accountType = "recruiter") => {
  users += 1;
  const email = `user${users}-${Date.now()}@example.com`;
  const { body } = await request("POST", "/auth/signup", {
    body: { name: "Test User", email, password: "secret1", account_type: accountType },
  });
  return { token: body.token, email };
};

export const resumeForm = (roleId, ...files) => {
  const form = new FormData();
  form.append("roleId", String(roleId));
  for (const [name, content = "%PDF fake", type = "application/pdf"] of files) {
    form.append("candidates", new Blob([content], { type }), name);
  }
  return form;
};

export const close = async () => {
  await pool.query("DROP TABLE IF EXISTS job_scores, jobs, resumes, candidates, roles, users");
  await pool.end();
  server.close();
  mlServer.close();
};
