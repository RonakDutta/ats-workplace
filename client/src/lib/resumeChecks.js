// The same idea of a "result" as services/tips.py in the ML service.
const RESULT = /\d\s*(?:%|percent|x\b)|[$€£]\s*\d|\b\d{2,}\b(?!\s*(?:-|–|\/)\s*\d)/i;
const YEAR = /\b(?:19|20)\d\d\b/g;
const WORDS = { few: 120, many: 1100 };
const ENOUGH_SKILLS = 6;
const ENOUGH_RESULTS = 2;

const linesWithResults = (text) =>
  text
    .split("\n")
    .filter((line) => !/[@+]/.test(line))
    .map((line) => line.replace(YEAR, ""))
    .filter((line) => line.trim().split(/\s+/).length >= 5 && RESULT.test(line)).length;

/**
 * What any recruiter's software looks for, before there is a job to compare
 * with. Each check is `{ id, ok, title, detail }`.
 */
export function checkResume({ resume_text: text, skills, profile }) {
  const words = text.trim().split(/\s+/).length;
  const results = linesWithResults(text);

  const check = (id, ok, good, bad, detail) => ({ id, ok, title: ok ? good : bad, detail: ok ? null : detail });
  return [
    check("name", Boolean(profile.name), "Your name can be read", "Your name was not found", "Put it on a line of its own at the top."),
    check("email", Boolean(profile.email), "Email address found", "No email address found", "Without one, a recruiter cannot write back."),
    check("phone", Boolean(profile.phone), "Phone number found", "No phone number found", "Add one if you are happy to be called."),
    check(
      "dates",
      profile.years_experience != null,
      "Work dates can be read",
      "No work dates found",
      "Give every job a start and an end, such as 2021 - Present.",
    ),
    check(
      "skills",
      skills.length >= ENOUGH_SKILLS,
      `${skills.length} skills found`,
      skills.length === 0 ? "No skills found" : `Only ${skills.length} ${skills.length === 1 ? "skill" : "skills"} found`,
      "Name the tools and languages you use, spelled the way job posts spell them.",
    ),
    check(
      "results",
      results >= ENOUGH_RESULTS,
      "Your work shows results",
      "Few results with numbers",
      "Say what changed: time saved, users reached, money earned.",
    ),
    check(
      "length",
      words >= WORDS.few && words <= WORDS.many,
      "Good length",
      words < WORDS.few ? "Very short" : "Longer than two pages",
      words < WORDS.few ? "There is little here to match against a job. Describe what you did." : "Cut older or unrelated work first.",
    ),
  ];
}
