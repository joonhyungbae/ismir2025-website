"""Classify the first item of each conference website's top-level menu.

Sampling frame: every conference that ACM SIGCHI lists as sponsored on
https://sigchi.org/conferences/, taking the 2024 edition and the website that
SIGCHI's conference history gives for it (2023 editions are a check).
The menus in data/menu_survey_2026-12-12.csv were read at a 1440 px wide
browser window on 2026-12-12. The result is written up in docs/MENU-SURVEY.md.

Rule: skip general entries (home, about, blog, committees, and the like) and
classify the first remaining item as
  pre-event  needed before or during the event (calls, submission, dates,
             registration, attending, authors, reviewers)
  record     still useful after the event (program, keynotes, proceedings,
             accepted papers, awards)
A second measure checks whether any pre-event item comes before the first
record item anywhere in the menu.

Usage: python3 menu_survey.py
"""
import csv
import os
import re

HERE = os.path.dirname(os.path.abspath(__file__))
DATA = os.path.join(HERE, "data", "menu_survey_2026-12-12.csv")

GENERAL = [
    r"^home$", r"^welcome", r"^overview$", r"^about", r"^blog$", r"^news",
    r"organi[sz]", r"committee", r"^steering$", r"code of conduct", r"^contact",
    r"accessibility", r"^equity$", r"diversity", r"sustainability",
    r"^past ", r"^series$", r"^search$", r"^resources$", r"^press",
    r"^sponsor", r"^conference$", r"^compass 2025$", r"^more$",
    r"^gallery$", r"^aftermovie$", r"^local attractions$", r"^site visits$",
]
PRE = [
    r"submi", r"contribut", r"^calls?\b", r"call for", r"participat",
    r"authors", r"reviewers", r"dates", r"regist", r"attend", r"travel",
    r"accommodation", r"^venue$", r"grants", r"financial support", r"^tracks$",
]
RECORD = [
    r"program", r"keynote", r"proceedings", r"accepted", r"awards", r"^toc$",
]


def classify(item):
    s = item.strip().lower()
    if any(re.search(p, s) for p in RECORD):
        return "record"
    if any(re.search(p, s) for p in PRE):
        return "pre-event"
    if any(re.search(p, s) for p in GENERAL):
        return "general"
    return "other"


def main():
    rows = list(csv.DictReader(open(DATA, encoding="utf-8")))
    for year in ("2024", "2023"):
        counts = {"pre-event": 0, "record": 0}
        before = 0
        unread = []
        print(f"\n{year} editions")
        for r in rows:
            if r["year"] != year:
                continue
            if r["status"] != "ok":
                unread.append(f'{r["conference"]} ({r["status"]})')
                continue
            items = [i.strip() for i in r["top_menu_in_order"].split(";") if i.strip()]
            kinds = [classify(i) for i in items]
            others = [i for i, k in zip(items, kinds) if k == "other"]
            first = next((i for i, k in zip(items, kinds) if k in counts), None)
            kind = classify(first)
            counts[kind] += 1
            first_record = next((n for n, k in enumerate(kinds) if k == "record"), len(kinds))
            pre_first = "pre-event" in kinds[:first_record]
            before += pre_first
            note = f"  unclassified: {others}" if others else ""
            print(f'  {r["conference"]:10s} {kind:9s} first="{first}"{note}')
        n = sum(counts.values())
        print(f"  read {n}, pre-event first {counts['pre-event']}, record first {counts['record']}")
        print(f"  pre-event item before the first record item: {before} of {n}")
        print(f"  not read: {', '.join(unread)}")


if __name__ == "__main__":
    main()
