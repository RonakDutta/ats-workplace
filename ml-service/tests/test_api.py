import pymupdf
import pytest
from fastapi.testclient import TestClient

from main import app
from services.scoring import combine, skill_score
from services import summary

client = TestClient(app)

JOB = "Frontend engineer. Requirements: React, TypeScript and GraphQL. Docker is a plus."
RESUME = "Priya Sharma\npriya@example.com\nBuilt a dashboard in React and TypeScript for the frontend team."


def make_pdf(text):
    with pymupdf.open() as pdf:
        pdf.new_page().insert_text((50, 70), text)
        return pdf.tobytes()


def test_scores_a_pdf():
    response = client.post(
        "/api/match", data={"description": JOB}, files={"file": ("cv.pdf", make_pdf(RESUME), "application/pdf")}
    )
    body = response.json()
    assert response.status_code == 200
    assert body["matched_skills"] == ["React", "TypeScript"]
    assert body["missing_skills"] == ["GraphQL"]
    assert body["missing_preferred"] == ["Docker"]
    assert body["profile"]["name"] == "Priya Sharma"
    assert body["summary_source"] == "basic"
    assert 0 < body["score"] <= 100


def test_text_scores_the_same_as_its_pdf():
    first = client.post(
        "/api/match", data={"description": JOB}, files={"file": ("cv.pdf", make_pdf(RESUME), "application/pdf")}
    ).json()
    again = client.post("/api/match", data={"description": JOB, "resume_text": first["resume_text"]}).json()
    assert again == first


@pytest.mark.parametrize(
    "data, message",
    [
        ({"description": "  ", "resume_text": RESUME}, "The job description is empty."),
        ({"description": JOB}, "No text could be read"),
        ({}, "The job description is empty."),
        ({"description": JOB, "resume_text": RESUME, "reader": "someone"}, "The reader must be"),
        ({"description": JOB, "resume_text": RESUME, "strictness": "high"}, "The strictness must be"),
        ({"description": JOB, "resume_text": RESUME, "strictness": "101"}, "The strictness must be"),
    ],
)
def test_bad_requests(data, message):
    response = client.post("/api/match", data=data)
    assert response.status_code == 400
    assert response.json()["detail"].startswith(message)


def test_related_resume_beats_unrelated_one():
    def score(resume):
        return client.post("/api/match", data={"description": JOB, "resume_text": resume}).json()["score"]

    assert score(RESUME) > score("Luca Bianchi. Head chef who designed seasonal menus and ran a kitchen.") + 40


def test_skill_score_weighs_required_over_preferred():
    assert skill_score({"A", "B"}, set(), {"A"}) == 50
    assert skill_score({"A"}, {"B"}, {"A"}) == 85
    assert skill_score({"A"}, {"B"}, {"B"}) == 15


def test_strictness():
    assert combine(100, 0, 80, True) == (80, 0.8)
    assert combine(0, 60, 80, False) == (60, 0.0)


class FakeGemini:
    """Stands in for the Gemini client and plays back a list of results."""

    def __init__(self, results):
        self.results = results
        self.models = self
        self.asked = []

    def generate_content(self, model, **_):
        self.asked.append(model)
        result = self.results.pop(0)
        if isinstance(result, int):
            raise summary.errors.APIError(result, {"error": {"message": "failed"}})
        return type("Response", (), {"text": result})


@pytest.mark.parametrize(
    "results, expected, calls",
    [
        (["Good fit."], "Good fit.", 1),
        ([429, "Good fit."], "Good fit.", 2),
        ([404, "Good fit."], "Good fit.", 2),
        ([400], "", 1),
        ([429, 429, 429], "", 3),
    ],
)
def test_gemini_failures(monkeypatch, results, expected, calls):
    fake = FakeGemini(results)
    monkeypatch.setattr(summary.genai, "Client", lambda api_key: fake)
    monkeypatch.setattr(summary.time, "sleep", lambda seconds: None)
    assert summary.ai_summary("key", JOB, RESUME, 80, ["React"], []) == expected
    assert len(fake.asked) == calls


def test_basic_summary():
    assert summary.basic_summary(["A"], []) == "The resume shows every required skill: A."
    assert summary.basic_summary(["A", "B"], ["C"]) == "The resume shows 2 of 3 required skills: A and B. Not found: C."
    assert "C, D, E and 1 more" in summary.basic_summary([], ["C", "D", "E", "F"])


def test_reads_a_resume_without_a_job():
    pdf = {"file": ("cv.pdf", make_pdf(RESUME), "application/pdf")}
    body = client.post("/api/resume", files=pdf).json()
    assert body["skills"] == ["React", "TypeScript"]
    assert body["profile"]["email"] == "priya@example.com"

    blank = {"file": ("cv.pdf", b"not a pdf", "application/pdf")}
    assert client.post("/api/resume", files=blank).status_code == 400


def test_wording_for_the_candidate():
    form = {"description": JOB, "resume_text": RESUME, "reader": "candidate"}
    body = client.post("/api/match", data=form).json()
    assert body["ai_summary"].startswith("Your resume shows 2 of 3")
    assert "to the person who wrote this resume" in summary.build_prompt(JOB, RESUME, 80, [], [], "candidate")


def test_one_of_two_alternatives_is_enough():
    job = "Requirements: React. Testing with Jest or Cypress."
    with_jest = client.post("/api/match", data={"description": job, "resume_text": "Wrote React apps and Jest tests"})
    assert with_jest.json()["missing_skills"] == []
    neither = client.post("/api/match", data={"description": job, "resume_text": "Wrote React apps"})
    assert neither.json()["missing_skills"] == ["Cypress", "Jest"]


def test_reading_needs_a_file():
    response = client.post("/api/resume")
    assert (response.status_code, response.json()) == (400, {"detail": "No resume was uploaded."})


def test_health():
    assert client.get("/health").json() == {"status": "ok"}
