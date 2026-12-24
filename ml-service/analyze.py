from job import required_years, split_requirements
from resume import read_profile
from scoring import combine, similarity_score, skill_score
from skills import find_evidence, find_skills
from summary import ai_summary, basic_summary


def analyze(description, resume_text, api_key="", strictness=50):
    """Score one resume against one job description."""
    required, preferred = split_requirements(description)
    resume_skills = find_skills(resume_text)

    matched = sorted(required & resume_skills)
    missing = sorted(required - resume_skills)
    matched_preferred = sorted(preferred & resume_skills)
    missing_preferred = sorted(preferred - resume_skills)
    extra = sorted(resume_skills - required - preferred)

    skills = skill_score(required, preferred, resume_skills)
    similarity = similarity_score(description, resume_text)
    score, skill_weight = combine(skills, similarity, strictness, bool(required))

    summary = ai_summary(api_key, description, resume_text, score, matched, missing)

    return {
        "score": score,
        "matched_skills": matched,
        "missing_skills": missing,
        "matched_preferred": matched_preferred,
        "missing_preferred": missing_preferred,
        "all_candidate_skills": matched + matched_preferred + extra,
        "evidence": find_evidence(resume_text, matched + matched_preferred),
        "profile": read_profile(resume_text),
        "required_years": required_years(description),
        "ai_summary": summary or basic_summary(score, matched, missing),
        "summary_source": "ai" if summary else "basic",
        "breakdown": {
            "keyword_score": round(skills),
            "semantic_score": round(similarity),
            "keyword_weight": skill_weight,
        },
        "resume_text": resume_text,
    }
