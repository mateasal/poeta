#!/usr/bin/env python3
"""Build offline semantic-search assets for the Poéta app.

Loads the trained Word2Vec vectors + the per-poem lemma tokens, then emits a
compact JSON the app can use to do semantic search fully on-device (the 192 MB
model itself is never shipped):

  - poemVectors : int8-quantized, L2-normalized document vector per poem
                  (mean of the poem's lemma word vectors), 13362 x 100
  - words       : the most frequent ~N lemmas (for embedding the user's query)
  - wordVectors : int8-quantized raw vectors for those words, N x 100
  - wordScale   : dequantization factor for wordVectors (poemVectors use 1/127)

Output: ../PoetaProjekt/assets/data/semantic.json
"""
import base64
import json
import os
import pickle

import numpy as np
from gensim.models import KeyedVectors

HERE = os.path.dirname(os.path.abspath(__file__))
DP = os.path.join(HERE, "..", "data_pipeline")
OUT_DIR = os.path.join(HERE, "..", "..", "PoetaProjekt", "assets", "data")
# .bin (JSON text) so Metro bundles it as a runtime asset, not inlined into JS.
OUT = os.path.join(OUT_DIR, "semantic.bin")

DIM = 100
N_WORDS = 50000  # most frequent lemmas kept for query embedding
EXPECTED_POEMS = 13362


def main() -> None:
    print("Loading vectors + tokens ...")
    kv = KeyedVectors.load_word2vec_format(os.path.join(DP, "trained_model.model"))
    tokens = pickle.load(open(os.path.join(DP, "lemmatized_tokens"), "rb"))
    assert len(tokens) == EXPECTED_POEMS, f"got {len(tokens)} token lists"
    assert kv.vector_size == DIM

    # --- per-poem document vectors (mean of token vectors), L2-normalized ---
    poem_vecs = np.zeros((len(tokens), DIM), dtype=np.float32)
    for i, toks in enumerate(tokens):
        vecs = [kv.get_vector(t) for t in toks if t in kv]
        if vecs:
            v = np.mean(vecs, axis=0)
            n = np.linalg.norm(v)
            if n > 0:
                poem_vecs[i] = v / n
    poem_q = np.clip(np.round(poem_vecs * 127), -127, 127).astype(np.int8)

    # --- trimmed word table for embedding queries (raw vectors) ---
    words = kv.index_to_key[:N_WORDS]
    word_mat = np.stack([kv.get_vector(w) for w in words]).astype(np.float32)
    word_scale = float(np.abs(word_mat).max()) / 127.0
    word_q = np.clip(np.round(word_mat / word_scale), -127, 127).astype(np.int8)

    out = {
        "dim": DIM,
        "poemCount": len(tokens),
        "wordScale": word_scale,
        "poemVectors": base64.b64encode(poem_q.tobytes()).decode("ascii"),
        "words": words,
        "wordVectors": base64.b64encode(word_q.tobytes()).decode("ascii"),
    }
    os.makedirs(OUT_DIR, exist_ok=True)
    with open(OUT, "w", encoding="utf-8") as f:
        json.dump(out, f, ensure_ascii=False, separators=(",", ":"))

    size_mb = os.path.getsize(OUT) / 1e6
    print(f"Wrote {OUT}  ({size_mb:.1f} MB)")
    print(f"  poems={len(tokens)}  words={len(words)}  dim={DIM}  wordScale={word_scale:.5f}")

    # sanity: nearest poems to a theme word, by the same math the app will use
    def query(word):
        if word not in kv:
            return f"'{word}' not in vocab"
        qv = kv.get_vector(word).astype(np.float32)
        qv /= np.linalg.norm(qv)
        sims = (poem_q.astype(np.float32) / 127.0) @ qv
        top = np.argsort(-sims)[:3]
        return [(int(i), round(float(sims[i]), 3)) for i in top]

    for w in ("szerelem", "halál", "tavasz", "karácsony"):
        print(f"  top poems for '{w}': {query(w)}")


if __name__ == "__main__":
    main()
