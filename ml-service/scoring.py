import numpy as np
from sentence_transformers import SentenceTransformer

model = SentenceTransformer("all-MiniLM-L6-v2")

CHUNK_SIZE = 160
CHUNK_STEP = 120

# Measured on sample pairs: unrelated resumes sit around 0.15, partly related
# ones around 0.39 and strong matches around 0.67.
LOWEST_SIMILARITY = 0.15
HIGHEST_SIMILARITY = 0.65

# With nice-to-have skills in the job, they decide this much of the skill score.
PREFERRED_SHARE = 0.15


def split_into_chunks(text):
    words = text.split()
    if len(words) <= CHUNK_SIZE:
        return [" ".join(words)]

    chunks = []
    for start in range(0, len(words) - CHUNK_SIZE + CHUNK_STEP, CHUNK_STEP):
        chunks.append(" ".join(words[start : start + CHUNK_SIZE]))
    return chunks


def embed(text):
    vectors = model.encode(split_into_chunks(text), normalize_embeddings=True)
    average = vectors.mean(axis=0)
    return average / (np.linalg.norm(average) or 1.0)


def to_percent(value):
    return min(100.0, max(0.0, value * 100))


def similarity_score(job_text, resume_text):
    """How close the resume reads to the job description overall, 0 to 100."""
    similarity = float(np.dot(embed(job_text), embed(resume_text)))
    return to_percent((similarity - LOWEST_SIMILARITY) / (HIGHEST_SIMILARITY - LOWEST_SIMILARITY))


def skill_score(required, preferred, resume_skills):
    """How many of the skills asked for are in the resume, 0 to 100."""
    if not required:
        return 0.0

    required_share = len(required & resume_skills) / len(required)
    if not preferred:
        return to_percent(required_share)

    preferred_share = len(preferred & resume_skills) / len(preferred)
    return to_percent(required_share * (1 - PREFERRED_SHARE) + preferred_share * PREFERRED_SHARE)


def combine(skills, similarity, strictness, has_required_skills):
    """Mix both scores. Strictness 100 looks at skills only, 0 at similarity only."""
    weight = min(100, max(0, strictness)) / 100 if has_required_skills else 0.0
    return round(skills * weight + similarity * (1 - weight)), weight
