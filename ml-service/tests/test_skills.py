import pytest

from services.skills import find_evidence, find_skills


@pytest.mark.parametrize(
    "text, expected",
    [
        ("React.js, TypeScript/JavaScript and Node.js", {"React", "TypeScript", "JavaScript", "Node.js"}),
        ("React Native", {"React Native"}),
        ("Tailwind CSS and GitHub Actions", {"Tailwind CSS", "GitHub Actions"}),
        ("C++, C# and ASP.NET", {"C++", "C#", ".NET"}),
        ("Used scikit\nlearn at work", {"Scikit-learn"}),
        ("I wrote Java.", {"Java"}),
    ],
)
def test_finds_named_skills(text, expected):
    assert find_skills(text) == expected


@pytest.mark.parametrize(
    "text",
    [
        "Series C startup",
        "Rich in vitamin C",
        "John C. Smith, head of R&D",
        "Go to market strategy",
        "Spring 2024 internship",
        "Express your ideas",
        "Worked with the REST of the team",
        "Grades: A, B, C",
        "Ability to excel in fast teams",
    ],
)
def test_ignores_ordinary_words(text):
    assert find_skills(text) == set()


@pytest.mark.parametrize(
    "text, expected",
    [
        ("Languages: Python, Go, R, C", {"Python", "Go", "R", "C"}),
        ("Built Go services", {"Go"}),
        ("Spring microservices on Oracle database", {"Spring Boot", "Oracle DB", "Microservices"}),
        ("Proficient in Excel, Tableau", {"Excel", "Tableau"}),
        ("Node and Express", {"Node.js", "Express.js"}),
        ("Python\nGo\nRust", {"Python", "Go", "Rust"}),
    ],
)
def test_accepts_ambiguous_words_in_technical_context(text, expected):
    assert find_skills(text) == expected


def test_evidence_prefers_a_sentence_over_a_list():
    resume = "Skills: React, Python, Docker\n• Rebuilt the billing page in React, halving load time"
    assert find_evidence(resume, ["React"]) == [
        {"skill": "React", "quote": "Rebuilt the billing page in React, halving load time"}
    ]
