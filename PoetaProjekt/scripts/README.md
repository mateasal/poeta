# Data export scripts

These scripts regenerate the bundled data assets in `../assets/data/` from the Python corpus. Run them from the `PoetPython/` directory (they write directly into the app's assets folder).

The full pipeline and prerequisites are documented in [`PoetPython/README.md`](../../PoetPython/README.md).

## Scripts

### `build_app_data.py`
Reads `PoetPython/data_pipeline/preprocessed_df.csv` and writes `assets/data/poems.bin` — a compact JSON file with all 13,362 poems (`id`, `author`, `title`, `text`, `url`, `century`). Also cleans the doubled-newline whitespace present in the raw scraped text.

```bash
cd PoetPython && python export/build_app_data.py
```

### `build_semantic.py`
Reads the trained Word2Vec model and the lemmatized token lists, then writes `assets/data/semantic.bin` — a JSON file containing:
- `poemVectors`: int8-quantized, L2-normalized document vector per poem (mean of its token vectors)
- `words` + `wordVectors`: a trimmed word→vector lookup table for the 50,000 most frequent lemmas (for embedding search queries on-device)

```bash
cd PoetPython && python export/build_semantic.py
```

## When to re-run

Only needed if:
- You add new poems or poets to the corpus
- You retrain the Word2Vec model
- You change the whitespace-cleaning logic

The generated `.bin` files are committed to the repo, so most contributors never need to run these.
