#!/usr/bin/env python3
"""Export the poem corpus into a compact JSON bundle for the Poéta app.

Source: data_pipeline/preprocessed_df.csv (13,362 poems, all 50 poets).
Output: ../PoetaProjekt/assets/data/poems.json

Each poem becomes: {id, author, title, text, url, century}

The raw `Szöveg` column has every line break doubled (run of 2 newlines = a
single line break, run of 4 = a stanza break) plus trailing spaces, so we
collapse newline runs to n//2 and trim per-line whitespace.
"""
import csv
import json
import os
import re
import sys

csv.field_size_limit(sys.maxsize)

HERE = os.path.dirname(os.path.abspath(__file__))
SRC = os.path.join(HERE, "..", "data_pipeline", "preprocessed_df.csv")
OUT_DIR = os.path.join(HERE, "..", "..", "PoetaProjekt", "assets", "data")
# .bin (JSON text) so Metro bundles it as a runtime asset, not inlined into JS.
OUT = os.path.join(OUT_DIR, "poems.bin")

EXPECTED_COUNT = 13362


def clean_text(raw: str) -> str:
    # Strip trailing spaces on each physical line.
    raw = re.sub(r"[ \t]+(?=\n)", "", raw)
    # Every newline was doubled in the source: halve each run (min 1).
    raw = re.sub(r"\n+", lambda m: "\n" * max(1, len(m.group()) // 2), raw)
    return raw.strip()


def normalize_century(c: str) -> str:
    c = c.strip()
    # Fix missing space, e.g. "18.század" -> "18. század".
    return re.sub(r"\.(?=\S)", ". ", c)


def main() -> None:
    poems = []
    with open(SRC, encoding="utf-8") as f:
        reader = csv.DictReader(f)
        for i, row in enumerate(reader):
            text = clean_text(row["Szöveg"])
            if not text:
                continue
            poems.append({
                "id": i,
                "author": row["Szerző"].strip(),
                "title": row["Műcím"].strip(),
                "text": text,
                "url": row["Webcím"].strip(),
                "century": normalize_century(row.get("Évszázad", "")),
            })

    assert len(poems) == EXPECTED_COUNT, \
        f"Expected {EXPECTED_COUNT} poems, got {len(poems)}"

    os.makedirs(OUT_DIR, exist_ok=True)
    with open(OUT, "w", encoding="utf-8") as f:
        json.dump(poems, f, ensure_ascii=False, separators=(",", ":"))

    size_mb = os.path.getsize(OUT) / 1e6
    authors = {p["author"] for p in poems}
    print(f"Wrote {len(poems)} poems ({len(authors)} authors) -> {OUT}")
    print(f"Bundle size: {size_mb:.1f} MB")


if __name__ == "__main__":
    main()
