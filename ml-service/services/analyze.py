from services.job import find_alternatives, required_years, split_requirements
from services.resume import read_profile
from services.scoring import combine, similarity_score, skill_score
from services.skills import find_evidence, find_skills
from services.summary import ai_summary, basic_summary
from services.tips import find_tips


def analyze(description, resume_text, api_key="", strictness=50, reader="recruiter"):
    """Score one resume against one job description. `reader` is who the wording speaks to."""
    required, preferred = split_requirements(description)
    resume_skills = find_skills(resume_text)

    # With one of "Jest or Cypress" on the resume, the other is not a gap.
    for pair in find_alternatives(description):
        if pair & resume_skills:
            required -= pair - resume_skills
            preferred -= pair - resume_skills

    matched = sorted(required & resume_skills)
    missing = sorted(required - resume_skills)
    matched_preferred = sorted(preferred & resume_skills)
    missing_preferred = sorted(preferred - resume_skills)
    extra = sorted(resume_skills - required - preferred)

    skills = skill_score(required, preferred, resume_skills)
    similarity = similarity_score(description, resume_text)
    score, skill_weight = combine(skills, similarity, strictness, bool(required))

    evidence = find_evidence(resume_text, matched + matched_preferred)
    profile = read_profile(resume_text)
    years = required_years(description)
    summary = ai_summary(api_key, description, resume_text, score, matched, missing, reader)

    return {
        "score": score,
        "matched_skills": matched,
        "missing_skills": missing,
        "matched_preferred": matched_preferred,
        "missing_preferred": missing_preferred,
        "all_candidate_skills": matched + matched_preferred + extra,
        "evidence": evidence,
        "profile": profile,
        "required_years": years,
        "tips": find_tips(resume_text, missing, missing_preferred, evidence, profile, years),
        "ai_summary": summary or basic_summary(matched, missing, reader),
        "summary_source": "ai" if summary else "basic",
        "breakdown": {
            "keyword_score": round(skills),
            "semantic_score": round(similarity),
            "keyword_weight": skill_weight,
        },
        "resume_text": resume_text,
    }
