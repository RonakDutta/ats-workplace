import re

from services.skills import find_skills

OPTIONAL = re.compile(
    r"nice[- ]to[- ]have|good to have|\bpreferred\b|\bbonus\b|\bdesirable\b|\boptional\b|"
    r"\b(?:a|an? (?:big|huge|strong)) plus\b|\bpluses\b|\bideally\b",
    re.IGNORECASE,
)
YEARS = re.compile(r"(\d{1,2})\s*(?:\+|plus)?\s*(?:(?:-|–|to)\s*\d{1,2}\s*)?\+?\s*years?", re.IGNORECASE)


def is_heading(line):
    return line.endswith(":") or (len(line.split()) <= 5 and not line.endswith((".", ",", ";")))


def split_requirements(description):
    """Sort the skills in a job description into must-have and nice-to-have."""
    required, preferred = set(), set()
    in_optional_section = False

    for line in description.splitlines():
        line = line.strip()
        if not line:
            continue

        is_bullet = line[0] in "-*•·–"
        if not is_bullet and is_heading(line) and not find_skills(line):
            in_optional_section = bool(OPTIONAL.search(line))
            continue

        for sentence in re.split(r"(?<=[.;!])\s+", line):
            optional = in_optional_section or OPTIONAL.search(sentence)
            (preferred if optional else required).update(find_skills(sentence))

    # Asked for anywhere as a must beats a second mention as a plus.
    preferred -= required
    if not required:
        return preferred, set()
    return required, preferred


def find_alternatives(description):
    """Pairs where one is enough, such as "Jest or Cypress"."""
    pairs = []
    for clause in re.split(r"\n|[,;.]\s|\s(?:and|with|including|using)\s", description, flags=re.IGNORECASE):
        options = [find_skills(option) for option in re.split(r"\sor\s", clause, flags=re.IGNORECASE)]
        for left, right in zip(options, options[1:]):
            if len(left) == len(right) == 1 and left != right:
                pairs.append(left | right)
    return pairs


def required_years(description):
    """Lowest number of years the job asks for, or None."""
    years = [int(match) for match in YEARS.findall(description)]
    years = [number for number in years if 0 < number <= 20]
    return min(years) if years else None
