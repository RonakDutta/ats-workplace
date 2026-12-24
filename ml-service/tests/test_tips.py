from services.skills import find_evidence
from services.tips import find_tips, lines_with_results

PROFILE = {"email": "a@example.com", "years_experience": 3.2}
RESULTS = "Cut the loading time of the dashboard by 40%"


def titles(text=RESULTS, missing=(), preferred=(), skills=(), profile=PROFILE, years=None):
    evidence = find_evidence(text, skills)
    return [tip["title"] for tip in find_tips(text, list(missing), list(preferred), evidence, profile, years)]


def test_missing_skills_come_first_and_at_most_two():
    assert titles(missing=["Docker", "GraphQL", "Jest"]) == [
        "Mention Docker if you have used it",
        "Mention GraphQL if you have used it",
    ]


def test_a_skill_that_is_only_listed():
    listed = f"Skills: React, Docker, GraphQL\n{RESULTS}"
    assert titles(listed, skills=["React"]) == ["Show how you used React"]
    assert titles(f"Built the customer dashboard in React\n{RESULTS}", skills=["React"]) == []


def test_results_ignore_dates_and_phone_numbers():
    assert lines_with_results("Moved 200 components to a new design system")
    assert not lines_with_results("Senior engineer at Acme Ltd, March 2019 to June 2021")
    assert not lines_with_results("Call me any time on +44 20 7946 0958")
    assert titles("Worked on the website with the team") == ["Add results with numbers"]


def test_years_email_and_bonus():
    assert titles(years=5) == ["The job asks for 5 years"]
    assert titles(years=3) == []
    assert titles(profile={"email": None, "years_experience": None}, years=5) == ["Add your email address"]
    assert titles(preferred=["AWS"]) == ["AWS would be a bonus"]
    assert titles(missing=["Docker"], preferred=["AWS"]) == ["Mention Docker if you have used it"]
