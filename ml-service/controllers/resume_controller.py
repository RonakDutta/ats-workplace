from express import HttpError
from services.analyze import analyze
from services.resume import read_pdf, read_profile
from services.skills import find_skills

READERS = ["recruiter", "candidate"]
DEFAULT_STRICTNESS = 50


def match_resume(req, res):
    """Scores a resume against a job. Takes a PDF, or the text of one that was read earlier."""
    description = req.body.get("description", "").strip()
    api_key = req.body.get("api_key", "").strip()
    strictness = read_strictness(req.body.get("strictness"))
    reader = req.body.get("reader", "recruiter")

    if not description:
        raise HttpError(400, "The job description is empty.")
    if reader not in READERS:
        raise HttpError(400, "The reader must be recruiter or candidate.")

    resume_text = read_pdf(req.file.buffer) if req.file else req.body.get("resume_text", "")
    require_text(resume_text)

    res.json(analyze(description, resume_text, api_key, strictness, reader))


def read_resume(req, res):
    """What can be read from a resume on its own, before there is a job to compare it with."""
    if not req.file:
        raise HttpError(400, "No resume was uploaded.")

    resume_text = read_pdf(req.file.buffer)
    require_text(resume_text)

    res.json(
        {
            "resume_text": resume_text,
            "skills": sorted(find_skills(resume_text)),
            "profile": read_profile(resume_text),
        }
    )


def require_text(resume_text):
    if not resume_text.strip():
        raise HttpError(400, "No text could be read from this PDF. Scanned image PDFs are not supported.")


def read_strictness(value):
    if value in (None, ""):
        return DEFAULT_STRICTNESS
    if not value.isdigit() or int(value) > 100:
        raise HttpError(400, "The strictness must be a number from 0 to 100.")
    return int(value)
