# Poéta — Data Pipeline

The Python data pipeline that built the corpus and trained the semantic search model for the Poéta app.

## What it produced

| Output | Size | Description |
|---|---|---|
| `PoetaProjekt/assets/data/poems.bin` | 22 MB | 13,362 poems with full text, as JSON |
| `PoetaProjekt/assets/data/semantic.bin` | 9 MB | Pre-computed Word2Vec vectors for offline semantic search |

Both files are committed to the app repo and ready to use. **You only need this pipeline if you want to add new poems or retrain the model.**

## The corpus

13,362 poems from **50 Hungarian poets** spanning the 16th–20th century, scraped from [Versár / Arcanum](https://www.arcanum.com/hu/online-kiadvanyok/Verstar-verstar-otven-kolto-osszes-verse-2/).

Poets include Ady Endre, Arany János, Babits Mihály, Csokonai Vitéz Mihály, Kosztolányi Dezső, Petőfi Sándor, Vörösmarty Mihály, and 43 others.

## How the semantic search works

1. **Preprocessing** (`data_pipeline/01_preprocessing.ipynb`) — tokenizes and lemmatizes each poem using Hungarian morphological analysis, stripping punctuation and normalizing text.
2. **Modelling** (`data_pipeline/02_modelling.ipynb`) — trains a **Word2Vec** model (100-dimensional, window=5) on the lemmatized tokens. The vocabulary covers ~158,000 Hungarian lemmas.
3. **Export** (`export/build_semantic.py`) — computes a **document vector** per poem (TF-IDF-weighted mean of its token vectors, L2-normalized), then quantizes everything to int8. The 192 MB model never ships to the device — only the compact vector tables.
4. **On device** — the app embeds the query using the shipped word table, then does cosine similarity against all poem vectors in plain JavaScript. Results in ~50 ms.

## Structure

```
PoetPython/
├── scraping.py                 # Original scraper (Versár / Arcanum)
├── minden_vers_szoveggel.csv   # Raw scraped poems
├── data_pipeline/
│   ├── preprocessed_df.csv     # Cleaned corpus with lemma_tokens + century columns
│   ├── lemmatized_tokens       # Pickled per-poem token lists (used to train & export)
│   ├── trained_model.model     # Word2Vec model saved in word2vec text format
│   ├── 01_preprocessing.ipynb  # Tokenization + lemmatization pipeline
│   ├── 02_modelling.ipynb      # Word2Vec training + semantic search experiments
│   └── GPT testing.ipynb       # Experiments with GPT for thematic search
└── export/
    ├── build_app_data.py       # Exports poems.bin from preprocessed_df.csv
    └── build_semantic.py       # Exports semantic.bin from the trained model
```

## Running the export

**Prerequisites:** Python 3.8+, gensim, numpy, pandas.

```bash
cd PoetPython

# Create and activate a virtual environment (optional but recommended)
python -m venv venv && source venv/bin/activate

pip install gensim numpy pandas

# Export poem data (reads preprocessed_df.csv → writes PoetaProjekt/assets/data/poems.bin)
python export/build_app_data.py

# Export semantic vectors (reads trained_model.model + lemmatized_tokens →
#   writes PoetaProjekt/assets/data/semantic.bin)
python export/build_semantic.py
```

> **Model loading note:** The model must be loaded with `KeyedVectors.load_word2vec_format()` (not `Word2Vec.load()`), because it was saved in the word2vec text format.

## Re-scraping or expanding the corpus

Run `scraping.py` (requires `beautifulsoup4`, `requests`, `lxml`), then re-run the preprocessing notebook and the export scripts.
