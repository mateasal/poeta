// On-device semantic search over the poem corpus.
//
// Loads precomputed, int8-quantized document vectors (one per poem) plus a
// trimmed word-vector table (to embed the user's query). Similarity is cosine,
// computed as a dot product of L2-normalized vectors. The 192 MB Word2Vec model
// is never shipped — only these compact vectors (see PoetPython/export/build_semantic.py).
import { loadJsonAsset } from './assetLoader';
import { getPoemById } from './poems';

let semantic = null; // { dim, poemCount, wordScale, poemVectors, words, wordVectors }
let DIM, POEM_COUNT, WORD_SCALE;

// --- base64 -> Int8Array (no atob/Buffer dependency, works on Hermes + web) ---
const B64 = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789+/';
const B64LOOKUP = (() => {
  const t = new Uint8Array(256);
  for (let i = 0; i < B64.length; i++) t[B64.charCodeAt(i)] = i;
  return t;
})();

function base64ToInt8(b64) {
  let len = b64.length;
  let pad = 0;
  if (b64[len - 1] === '=') pad++;
  if (b64[len - 2] === '=') pad++;
  const byteLen = (len * 3) / 4 - pad;
  const bytes = new Int8Array(byteLen);
  let p = 0;
  for (let i = 0; i < len; i += 4) {
    const e1 = B64LOOKUP[b64.charCodeAt(i)];
    const e2 = B64LOOKUP[b64.charCodeAt(i + 1)];
    const e3 = B64LOOKUP[b64.charCodeAt(i + 2)];
    const e4 = B64LOOKUP[b64.charCodeAt(i + 3)];
    if (p < byteLen) bytes[p++] = (e1 << 2) | (e2 >> 4);
    if (p < byteLen) bytes[p++] = ((e2 & 15) << 4) | (e3 >> 2);
    if (p < byteLen) bytes[p++] = ((e3 & 3) << 6) | e4;
  }
  return bytes;
}

// Lazily loaded + decoded — keeps app startup cheap if the user never searches
// semantically (the 9 MB asset is only fetched on first semantic query).
let _poemVecs = null; // Int8Array[POEM_COUNT * DIM]
let _wordVecs = null; // Int8Array[words.length * DIM]
let _wordIndex = null; // Map<word, row>
let _loadingPromise = null;

async function ensureLoaded() {
  if (_poemVecs) return;
  if (!_loadingPromise) {
    _loadingPromise = loadJsonAsset(require('../assets/data/semantic.bin')).then((data) => {
      semantic = data;
      DIM = semantic.dim;
      POEM_COUNT = semantic.poemCount;
      WORD_SCALE = semantic.wordScale;
      _poemVecs = base64ToInt8(semantic.poemVectors);
      _wordVecs = base64ToInt8(semantic.wordVectors);
      _wordIndex = new Map();
      for (let i = 0; i < semantic.words.length; i++) {
        _wordIndex.set(semantic.words[i], i);
      }
    });
  }
  await _loadingPromise;
}

// Find a row in the word table for a query token: exact match, else a prefix
// match (Hungarian is agglutinative, so the typed form may be inflected).
function lookupWordRow(token) {
  if (_wordIndex.has(token)) return _wordIndex.get(token);
  if (token.length >= 4) {
    const words = semantic.words;
    for (let i = 0; i < words.length; i++) {
      if (words[i].startsWith(token)) return i;
    }
  }
  return -1;
}

// Build a unit query vector from the (accented, lowercased) query words.
// Returns null when no query word maps to the vocabulary.
function embedQuery(query) {
  const tokens = query.toLowerCase().trim().split(/\s+/).filter(Boolean);
  const q = new Float32Array(DIM);
  let found = 0;
  for (const tok of tokens) {
    const row = lookupWordRow(tok);
    if (row < 0) continue;
    const base = row * DIM;
    for (let d = 0; d < DIM; d++) q[d] += _wordVecs[base + d] * WORD_SCALE;
    found++;
  }
  if (found === 0) return null;
  let norm = 0;
  for (let d = 0; d < DIM; d++) norm += q[d] * q[d];
  norm = Math.sqrt(norm);
  if (norm === 0) return null;
  for (let d = 0; d < DIM; d++) q[d] /= norm;
  return q;
}

// Returns up to `topN` poems ranked by semantic similarity, or null if the
// query has no recognizable words (caller should fall back to keyword search).
export async function semanticSearch(query, topN = 50) {
  if (!query || !query.trim()) return null;
  await ensureLoaded();
  const q = embedQuery(query);
  if (!q) return null;

  const scores = new Float32Array(POEM_COUNT);
  for (let i = 0; i < POEM_COUNT; i++) {
    const base = i * DIM;
    let dot = 0;
    for (let d = 0; d < DIM; d++) dot += (_poemVecs[base + d] / 127) * q[d];
    scores[i] = dot;
  }

  // top-N by score
  const idx = Array.from({ length: POEM_COUNT }, (_, i) => i);
  idx.sort((a, b) => scores[b] - scores[a]);
  return idx.slice(0, topN).map((i) => getPoemById(i)).filter(Boolean);
}
