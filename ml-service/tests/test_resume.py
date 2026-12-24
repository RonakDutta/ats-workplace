from datetime import date

import pytest

from services.resume import find_name, find_phone, find_years, read_pdf, read_profile

TODAY = date(2026, 1, 15)


@pytest.mark.parametrize(
    "text, expected",
    [
        ("PRIYA SHARMA\nFrontend Engineer", "Priya Sharma"),
        ("Resume\nJean-Luc O'Neill\njl@example.com", "Jean-Luc O'Neill"),
        ("Marcus Lee | marcus@example.com | 555 0100", "Marcus Lee"),
        ("Zoë van der Berg", "Zoë van der Berg"),
        ("Senior Software Engineer\nWork Experience", None),
    ],
)
def test_find_name(text, expected):
    assert find_name(text) == expected


def test_overlapping_jobs_count_once():
    text = "Experience\nAcme  Jan 2020 - Jan 2022\nSide job  Jan 2021 - Jan 2023"
    assert find_years(text, TODAY) == 3.0


def test_current_job_and_education():
    text = "Experience\nAcme  01/2024 – Present\nEducation\nBSc  2016 - 2020"
    assert find_years(text, TODAY) == 2.0


def test_stated_years_are_the_fallback():
    assert find_years("Engineer with 7+ years of professional experience") == 7.0
    assert find_years("No dates here") is None


def test_phone_is_not_a_date_range():
    assert find_phone("2018 - 2022") is None
    assert find_phone("+44 20 7946 0958") == "+44 20 7946 0958"


def test_profile():
    profile = read_profile("Ana Costa\nana.costa@example.com")
    assert profile == {"name": "Ana Costa", "email": "ana.costa@example.com", "phone": None, "years_experience": None}


def test_broken_pdf_reads_as_empty():
    assert read_pdf(b"not a pdf") == ""
