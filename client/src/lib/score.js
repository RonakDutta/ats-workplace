/**
 * What a score means. Every label, filter and chart reads it from here.
 * `yourLabel` is the wording for someone looking at their own resume.
 */
export const SCORE_TIERS = [
  { id: "strong", min: 80, label: "Strong match", yourLabel: "Strong match", range: "80 and above", color: "text-accent", ring: "stroke-accent" },
  { id: "possible", min: 60, label: "Possible match", yourLabel: "Getting close", range: "60 to 79", color: "text-caution", ring: "stroke-caution-ring" },
  { id: "weak", min: 0, label: "Weak match", yourLabel: "Big gaps", range: "Below 60", color: "text-faint", ring: "stroke-faint" },
];

export function tierFor(score) {
  return SCORE_TIERS.find((tier) => score >= tier.min) ?? SCORE_TIERS.at(-1);
}
