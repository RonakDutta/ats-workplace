import pool from "../config/db.js";

const MINE = "FROM candidates JOIN roles ON roles.id = candidates.role_id WHERE roles.user_id = $1";

const TOTALS = `
  SELECT COUNT(*)::int AS candidates,
         ROUND(AVG(score))::int AS average_score,
         COUNT(*) FILTER (WHERE score >= 80)::int AS strong,
         COUNT(*) FILTER (WHERE score >= 60 AND score < 80)::int AS possible,
         COUNT(*) FILTER (WHERE score < 60)::int AS weak,
         COUNT(*) FILTER (WHERE status = 'new')::int AS new,
         COUNT(*) FILTER (WHERE status = 'shortlisted')::int AS shortlisted,
         COUNT(*) FILTER (WHERE status = 'maybe')::int AS maybe,
         COUNT(*) FILTER (WHERE status = 'rejected')::int AS rejected
  ${MINE}`;

const SKILL_GAPS = `
  WITH mine AS (SELECT matched_skills, missing_skills ${MINE}),
  asked AS (
    SELECT jsonb_array_elements_text(missing_skills::jsonb) AS skill, 1 AS missing FROM mine
    UNION ALL
    SELECT jsonb_array_elements_text(matched_skills::jsonb), 0 FROM mine
  )
  SELECT skill, SUM(missing)::int AS missing, COUNT(*)::int AS asked
  FROM asked
  GROUP BY skill
  HAVING SUM(missing) > 0
  ORDER BY missing DESC, skill
  LIMIT 8`;

const PER_DAY = `
  SELECT TO_CHAR(candidates.created_at, 'YYYY-MM-DD') AS date, COUNT(*)::int AS count
  ${MINE} AND candidates.created_at >= CURRENT_DATE - INTERVAL '13 days'
  GROUP BY 1
  ORDER BY 1`;

export const getMetrics = async (req, res) => {
  const [totals, skillGaps, perDay] = await Promise.all(
    [TOTALS, SKILL_GAPS, PER_DAY].map((query) => pool.query(query, [req.user.id])),
  );
  res.json({ totals: totals.rows[0], skillGaps: skillGaps.rows, perDay: perDay.rows });
};
