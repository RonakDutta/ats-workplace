import re

from skill_list import EXACT_CASE_SKILLS, SKILLS


def build_pattern(words, flags=0):
    # Longest first, so "React Native" is not also counted as "React".
    longest_first = sorted(words, key=len, reverse=True)
    options = "|".join(re.escape(word) for word in longest_first)
    return re.compile(rf"(?<![\w.#+])(?:{options})(?![\w#+])", flags)


ANY_CASE = build_pattern(SKILLS, re.IGNORECASE)
EXACT_CASE = build_pattern(EXACT_CASE_SKILLS)


def find_skills(text):
    text = " ".join(text.split())
    found = {SKILLS[match.group().lower()] for match in ANY_CASE.finditer(text)}

    # Blank out what was already matched, so "Express.js" is not read twice.
    leftover = ANY_CASE.sub(" ", text)
    found |= {EXACT_CASE_SKILLS[match.group()] for match in EXACT_CASE.finditer(leftover)}
    return found
