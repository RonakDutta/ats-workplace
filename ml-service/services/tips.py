import re

from services.skills import find_in_line

MAX_TIPS = 5
LONG_RESUME_WORDS = 1100
RESULT = re.compile(r"\d\s*(?:%|percent|x\b)|[$€£]\s*\d|\b\d{2,}\b(?!\s*(?:-|–|/)\s*\d)", re.IGNORECASE)
YEAR = re.compile(r"\b(?:19|20)\d\d\b")


def listed_only(evidence):
    """Skills whose best line is a bare list, with no work described around them."""
    return [
        item["skill"]
        for item in evidence
        if len(item["quote"].split()) / max(1, len(find_in_line(item["quote"]))) < 3
    ]


def lines_with_results(text):
    """Lines that name a result, such as 40% or 200 users. Dates and phone numbers do not count."""
    lines = [YEAR.sub("", line) for line in text.splitlines() if "@" not in line and "+" not in line]
    return [line for line in lines if len(line.split()) >= 5 and RESULT.search(line)]


def find_tips(resume_text, missing, missing_preferred, evidence, profile, years_asked):
    """What would help this resume most for this job, most useful first."""
    tips = []

    def add(title, detail):
        tips.append({"title": title, "detail": detail})

    for skill in missing[:2]:
        add(
            f"Mention {skill} if you have used it",
            f"The job asks for {skill} and your resume never names it. Add it to the work where you used it.",
        )

    for skill in listed_only(evidence)[:1]:
        add(
            f"Show how you used {skill}",
            f"{skill} only appears in a list. One line about what you built with it says much more.",
        )

    if not lines_with_results(resume_text):
        add(
            "Add results with numbers",
            "None of your work lines say what changed. Time saved, users reached or money earned all work.",
        )

    years = profile["years_experience"]
    if years_asked and years is not None and years < years_asked:
        add(
            f"The job asks for {years_asked} years",
            f"We count about {round(years)} from the dates on your resume. Check that every job has a start and end date.",
        )

    if not profile["email"]:
        add("Add your email address", "We could not find one, so a recruiter could not write back to you.")

    if len(resume_text.split()) > LONG_RESUME_WORDS:
        add("Make it shorter", "Your resume runs past two pages. Cut older or unrelated work first.")

    if missing_preferred and not missing:
        add(
            f"{missing_preferred[0]} would be a bonus",
            "You cover every must-have. This one is only nice to have, so add it if it is true.",
        )

    return tips[:MAX_TIPS]
