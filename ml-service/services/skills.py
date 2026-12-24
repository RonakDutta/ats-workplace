import re

from services.skill_list import AMBIGUOUS_SKILLS, EXACT_CASE_SKILLS, SKILLS

# An ambiguous word counts when one of these comes right after it ("Go services")...
TECH_WORDS = (
    "api|apis|app|apps|application|applications|backend|charts|cluster|code|database|"
    "db|developer|development|endpoints|engineer|framework|language|microservices|mvc|"
    "programming|scripts|server|servers|service|services|spreadsheets"
)

# ...or when it sits in a list ("Python, Go and Rust").
LIST_BEFORE = re.compile(r"(?:^|[,;:/|•·(\[*-]|\b(?:and|or|in|with|using|of|via))\s*$", re.IGNORECASE)
LIST_AFTER = re.compile(r"\s*(?:$|[,;/|•·)\].]|(?:and|or)\b)", re.IGNORECASE)
TECH_AFTER = re.compile(rf"\s+(?:{TECH_WORDS})\b", re.IGNORECASE)


def build_pattern(words, flags=0):
    # Longest first, so "React Native" is not also counted as "React".
    longest_first = sorted(words, key=len, reverse=True)
    options = "|".join(re.escape(word) for word in longest_first)
    return re.compile(rf"(?<![\w.#+])(?:{options})(?![\w#+])", flags)


ANY_CASE = build_pattern(SKILLS, re.IGNORECASE)
EXACT_CASE = build_pattern(EXACT_CASE_SKILLS)
AMBIGUOUS = build_pattern(AMBIGUOUS_SKILLS)


def looks_technical(line, match):
    before = line[: match.start()]
    after = line[match.end() :]
    if TECH_AFTER.match(after):
        return True

    in_a_list = LIST_BEFORE.search(before) and LIST_AFTER.match(after)
    if len(match.group()) == 1:
        # Single letters also turn up in grades and initials, so the line has
        # to name another skill too.
        return bool(in_a_list and ANY_CASE.search(line))
    return bool(in_a_list)


def find_in_line(line):
    found = {SKILLS[match.group().lower()] for match in ANY_CASE.finditer(line)}
    found |= {EXACT_CASE_SKILLS[match.group()] for match in EXACT_CASE.finditer(line)}

    known = [match.span() for match in ANY_CASE.finditer(line)]
    for match in AMBIGUOUS.finditer(line):
        inside_known = any(start <= match.start() < end for start, end in known)
        if not inside_known and looks_technical(line, match):
            found.add(AMBIGUOUS_SKILLS[match.group()])
    return found


def find_skills(text):
    """Every known skill named in the text."""
    # The joined version catches names that wrap onto a second line.
    found = {SKILLS[match.group().lower()] for match in ANY_CASE.finditer(" ".join(text.split()))}
    for line in text.splitlines():
        found |= find_in_line(line)
    return found


def find_evidence(text, skills, max_length=180):
    """The line that best shows each skill: a sentence about work beats a bare list."""
    best = {}
    for line in text.splitlines():
        line = " ".join(line.split()).lstrip("•·*-– ")
        in_line = find_in_line(line)
        for skill in in_line & set(skills):
            # Words per skill: high for a sentence, low for a comma separated list.
            detail = min(len(line.split()), 25) / len(in_line)
            if skill not in best or detail > best[skill][0]:
                best[skill] = (detail, line)

    return [
        {"skill": skill, "quote": shorten(best[skill][1], max_length)}
        for skill in sorted(best)
    ]


def shorten(line, max_length):
    if len(line) <= max_length:
        return line
    return line[:max_length].rsplit(" ", 1)[0] + "…"
