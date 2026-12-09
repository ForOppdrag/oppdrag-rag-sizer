#!/usr/bin/env python3
"""Fail closed unless OpenSSF recognizes this repository as Passing or higher."""
import json
import os
import re
import sys
import urllib.parse
import urllib.request

def validate(data):
    if not isinstance(data, dict):
        raise ValueError("Unexpected badge response")
    if data.get("badge_level") not in {"passing", "silver", "gold"}:
        raise ValueError("Passing or higher required; received " + str(data.get("badge_level")))
    return data["badge_level"]

def main():
    repository = os.environ.get("GITHUB_REPOSITORY", "")
    if not re.fullmatch(r"[A-Za-z0-9_.-]+/[A-Za-z0-9_.-]+", repository):
        raise ValueError("Invalid or missing GITHUB_REPOSITORY")
    url = "https://www.bestpractices.dev/en/projects.json?" + urllib.parse.urlencode({"as":"badge","url":"https://github.com/" + repository})
    with urllib.request.urlopen(url, timeout=30) as response:
        final = urllib.parse.urlparse(response.geturl())
        if final.scheme != "https" or final.hostname != "www.bestpractices.dev" or not re.fullmatch(r"/(?:en/)?projects/\d+/badge\.json", final.path):
            raise ValueError("Unexpected badge response URL")
        status = validate(json.load(response))
    print("OpenSSF Best Practices:", repository, status, "(source: OpenSSF Best Practices badge contributors)")

if __name__ == "__main__":
    try:
        main()
    except Exception as exc:
        print("Delivery blocked:", exc, file=sys.stderr)
        sys.exit(1)
