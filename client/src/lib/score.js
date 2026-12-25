/**
 * What a score means. Every label, filter and chart reads it from here.
 * `yourLabel` is the wording for someone looking at their own resume.
 */
export const SCORE_TIERS = [
  { id: "strong", min: 80, label: "Strong match", yourLabel: "Strong match", range: "80 and above", tone: "tone-green" },
  { id: "possible", min: 60, label: "Possible match", yourLabel: "Getting close", range: "60 to 79", tone: "tone-yellow" },
  { id: "weak", min: 0, label: "Weak match", yourLabel: "Big gaps", range: "Below 60", tone: "tone-pink" },
];

const NOT_SCORED = { id: "none", label: "Not scored", yourLabel: "Not checked yet", tone: "tone-grey" };

export function tierFor(score) {
  if (score == null) return NOT_SCORED;
  return SCORE_TIERS.find((tier) => score >= tier.min) ?? SCORE_TIERS.at(-1);
}
