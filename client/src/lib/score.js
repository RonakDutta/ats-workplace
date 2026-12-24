/** What a score means. Every label, filter and chart reads it from here. */
export const SCORE_TIERS = [
  { id: "strong", min: 80, label: "Strong match", range: "80 and above", color: "text-accent" },
  { id: "possible", min: 60, label: "Possible match", range: "60 to 79", color: "text-caution" },
  { id: "weak", min: 0, label: "Weak match", range: "Below 60", color: "text-faint" },
];

export function tierFor(score) {
  return SCORE_TIERS.find((tier) => score >= tier.min) ?? SCORE_TIERS.at(-1);
}
