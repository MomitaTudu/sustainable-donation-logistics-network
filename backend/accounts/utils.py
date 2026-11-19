import re


def normalize_phone(value):
    """Remove common formatting characters. Returns None for empty input."""
    if not value:
        return None
    cleaned = re.sub(r"[\s\-().]", "", value)
    return cleaned or None
