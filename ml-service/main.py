from fastapi import FastAPI, File, Form, HTTPException, UploadFile

from analyze import analyze
from resume import read_pdf

app = FastAPI()


@app.post("/api/match")
def match_resume(
    description: str = Form(...),
    file: UploadFile | None = File(None),
    resume_text: str = Form(""),
    api_key: str = Form(""),
    strictness: int = Form(50),
):
    """Takes a PDF, or the text of one that was read earlier."""
    description = description.strip()
    if not description:
        raise HTTPException(status_code=400, detail="The job description is empty.")

    if file:
        resume_text = read_pdf(file.file.read())
    if not resume_text.strip():
        raise HTTPException(
            status_code=400,
            detail="No text could be read from this PDF. Scanned image PDFs are not supported.",
        )

    return analyze(description, resume_text, api_key.strip(), strictness)


@app.get("/health")
def health():
    return {"status": "ok"}


if __name__ == "__main__":
    import uvicorn

    uvicorn.run(app, host="0.0.0.0", port=8000)
