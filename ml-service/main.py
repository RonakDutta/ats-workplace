from typing import Literal

from fastapi import FastAPI, File, Form, HTTPException, UploadFile

from analyze import analyze
from resume import read_pdf, read_profile
from skills import find_skills

app = FastAPI()


def require_text(resume_text):
    if not resume_text.strip():
        raise HTTPException(
            status_code=400,
            detail="No text could be read from this PDF. Scanned image PDFs are not supported.",
        )


@app.post("/api/match")
def match_resume(
    description: str = Form(...),
    file: UploadFile | None = File(None),
    resume_text: str = Form(""),
    api_key: str = Form(""),
    strictness: int = Form(50),
    reader: Literal["recruiter", "candidate"] = Form("recruiter"),
):
    """Takes a PDF, or the text of one that was read earlier."""
    description = description.strip()
    if not description:
        raise HTTPException(status_code=400, detail="The job description is empty.")

    if file:
        resume_text = read_pdf(file.file.read())
    require_text(resume_text)

    return analyze(description, resume_text, api_key.strip(), strictness, reader)


@app.post("/api/resume")
def read_resume(file: UploadFile = File(...)):
    """What can be read from a resume on its own, before there is a job to compare it with."""
    resume_text = read_pdf(file.file.read())
    require_text(resume_text)
    return {
        "resume_text": resume_text,
        "skills": sorted(find_skills(resume_text)),
        "profile": read_profile(resume_text),
    }


@app.get("/health")
def health():
    return {"status": "ok"}


if __name__ == "__main__":
    import uvicorn

    uvicorn.run(app, host="0.0.0.0", port=8000)
