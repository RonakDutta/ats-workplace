from services.job import find_alternatives, required_years, split_requirements


def test_optional_section_is_nice_to_have():
    job = """Requirements:
- React and TypeScript
- 5+ years of experience

Nice to have:
- GraphQL
- React Native

Benefits
- We use Slack and Figma"""
    assert split_requirements(job) == ({"React", "TypeScript", "Figma"}, {"GraphQL", "React Native"})


def test_optional_wording_inside_a_line():
    assert split_requirements("Must know Python. Docker is a plus.") == ({"Python"}, {"Docker"})
    assert split_requirements("Preferred: AWS, Terraform\nPython required") == ({"Python"}, {"AWS", "Terraform"})


def test_required_wins_when_a_skill_is_named_twice():
    assert split_requirements("We need Python.\nBonus: Python and Rust") == ({"Python"}, {"Rust"})


def test_everything_optional_counts_as_required():
    assert split_requirements("Nice to have: Python") == ({"Python"}, set())


def test_required_years():
    assert required_years("5+ years of React, 3-5 years of SQL") == 3
    assert required_years("Four weeks of holiday") is None


def test_alternatives():
    assert find_alternatives("- Testing with Jest or Cypress\n- AWS or Docker") == [{"Jest", "Cypress"}, {"AWS", "Docker"}]
    assert find_alternatives("React, TypeScript, Jest or Cypress") == [{"Jest", "Cypress"}]
    assert find_alternatives("React and TypeScript, or similar tools") == []
