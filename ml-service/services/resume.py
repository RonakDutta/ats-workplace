import re
from datetime import date

import pymupdf

EMAIL = re.compile(r"[\w.+-]+@[\w-]+(?:\.[\w-]+)+")
PHONE = re.compile(r"(?<![\w/])\+?\(?\d[\d\s().-]{7,16}\d(?!\w)")
STATED_YEARS = re.compile(
    r"(\d{1,2})\s*\+?\s*years?(?:['’])?\s+(?:of\s+)?(?:[\w-]+\s+){0,3}?experience", re.IGNORECASE
)

MONTHS = "jan feb mar apr may jun jul aug sep oct nov dec".split()
MONTH = r"(?:(jan|feb|mar|apr|may|jun|jul|aug|sep|oct|nov|dec)[a-z]*\.?,?\s+|(\d{1,2})/)?"
DATE_RANGE = re.compile(
    rf"\b{MONTH}((?:19|20)\d\d)\s*(?:-|–|—|to|until)\s*(?:{MONTH}((?:19|20)\d\d)|(present|current|now|today))",
    re.IGNORECASE,
)

EDUCATION = re.compile(r"^(?:education|academic|qualifications|certifications?|courses|projects)\b", re.IGNORECASE)
OTHER_SECTION = re.compile(
    r"^(?:(?:work|professional|relevant)?\s*(?:experience|employment|history)|career)\b", re.IGNORECASE
)

NOT_A_NAME = re.compile(
    r"resume|curriculum|vitae|\bcv\b|profile|summary|engineer|developer|manager|designer|analyst|"
    r"scientist|consultant|contact|address|street|phone|email|experience|education|skills|page|objective",
    re.IGNORECASE,
)


def read_pdf(data):
    try:
        with pymupdf.open(stream=data, filetype="pdf") as pdf:
            pages = [page.get_text("text", sort=True) for page in pdf]
        return "\n".join(pages).replace("\x00", "").strip()
    except Exception as error:
        print("PDF Read Error:", error)
        return ""


def find_name(text):
    """The name is almost always one of the first lines, in two to four words."""
    for line in text.splitlines()[:8]:
        # A header can hold the name and contact details side by side.
        line = re.split(r"\s{3,}|[|•·,]", line.strip())[0].strip()
        words = line.split()
        if not 2 <= len(words) <= 4 or NOT_A_NAME.search(line):
            continue
        if all(re.fullmatch(r"[^\W\d_][^\W\d_.'’-]*(?:[.'’-][^\W\d_]*)*", word) for word in words):
            if all(word[0].isupper() for word in words if len(word) > 3):
                return line.title() if line.isupper() else line
    return None


def find_phone(text):
    for match in PHONE.finditer(text):
        digits = re.sub(r"\D", "", match.group())
        if 9 <= len(digits) <= 15 and not DATE_RANGE.search(match.group()):
            return " ".join(match.group().split())
    return None


def to_month(name, number, year, default):
    if name:
        month = MONTHS.index(name.lower()[:3]) + 1
    elif number and 1 <= int(number) <= 12:
        month = int(number)
    else:
        month = default
    return int(year) * 12 + month


def find_years(text, today=None):
    """Years of experience: the dated jobs added up, or the number they state."""
    today = today or date.today()
    this_month = today.year * 12 + today.month

    jobs = []
    in_education = False
    for line in text.splitlines():
        line = line.strip()
        if EDUCATION.match(line):
            in_education = True
        elif OTHER_SECTION.match(line):
            in_education = False
        if in_education:
            continue
        for match in DATE_RANGE.finditer(line):
            name, number, year, end_name, end_number, end_year, ongoing = match.groups()
            start = to_month(name, number, year, default=1)
            end = this_month if ongoing else to_month(end_name, end_number, end_year, default=12 if name or number else 1)
            if start < end <= this_month + 1:
                jobs.append((start, end))

    # Two jobs held at once only count once.
    months, reached = 0, 0
    for start, end in sorted(jobs):
        months += max(0, end - max(start, reached))
        reached = max(reached, end)

    if months:
        return round(months / 12, 1)
    stated = STATED_YEARS.search(text)
    return float(stated.group(1)) if stated else None


def read_profile(text):
    email = EMAIL.search(text)
    return {
        "name": find_name(text),
        "email": email.group() if email else None,
        "phone": find_phone(text),
        "years_experience": find_years(text),
    }
