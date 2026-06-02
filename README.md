# Poéta

A Hungarian poetry reader for mobile — 13,362 poems from 50 poets spanning the 16th to 20th century, with offline keyword and semantic search.

Inspired by *Nyugat* (1908–1941), the landmark Hungarian literary journal that shaped modern Hungarian poetry.

---

## What's in this repo

| Folder | What it is |
|---|---|
| [`PoetaProjekt/`](PoetaProjekt/) | The iOS/Android app (React Native / Expo SDK 51) |
| [`PoetPython/`](PoetPython/) | The data pipeline that built the corpus and trained the Word2Vec model |
| [`Design/`](Design/) | Original design assets and icons |

The two projects are intentionally separate. PoetPython ran once to produce the data; its outputs live inside `PoetaProjekt/assets/data/` and the app runs fully offline.

---

## Features

- **Mai vers** — a deterministic poem of the day, different every morning
- **Minden vers** — browse all 13,362 poems or the 50 poets, with search
- **Felfedezés** — dual Hungarian search:
  - *Kulcsszó* — full-text keyword search, accent-insensitive
  - *Jelentés* — offline semantic search via a pre-trained Word2Vec model (type *szerelem*, get Petőfi; type *halál*, get Arany)
- **Könyvjelzők** — bookmark poems, persisted locally across restarts
- **Dark mode** — warm *Nyugat*-inspired palette in both light and dark

---

## Getting started

See [`PoetaProjekt/README.md`](PoetaProjekt/README.md) to run the app, and [`PoetPython/README.md`](PoetPython/README.md) if you want to understand or re-run the data pipeline.
