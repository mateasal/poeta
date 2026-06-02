// Search helpers shared across the app.
import { getAllPoems } from './poems';

// Lowercase + strip Hungarian (and general) diacritics so "Ady" matches "ády"
// and "szerelem" matches "szerelém". Uses Unicode NFD decomposition where
// available, with an explicit fallback map for environments that lack it.
const FALLBACK = {
  á: 'a', é: 'e', í: 'i', ó: 'o', ö: 'o', ő: 'o',
  ú: 'u', ü: 'u', ű: 'u',
};

export function normalize(str) {
  if (!str) return '';
  let s = String(str).toLowerCase();
  if (typeof s.normalize === 'function') {
    s = s.normalize('NFD').replace(new RegExp('[\\u0300-\\u036f]', 'g'), '');
  } else {
    s = s.replace(/[áéíóöőúüű]/g, (c) => FALLBACK[c] || c);
  }
  return s.trim();
}

// Lazily-built normalized "author + title + text" blob per poem, so keyword
// search doesn't re-normalize 22 MB of text on every keystroke.
let _normIndex = null;
function ensureIndex() {
  if (_normIndex) return;
  const poems = getAllPoems();
  _normIndex = poems.map((p) => normalize(`${p.author} ${p.title} ${p.text}`));
}

// Substring keyword search over author/title/text, accent-insensitive.
export function keywordSearch(query, limit = 200) {
  const q = normalize(query);
  if (!q) return [];
  ensureIndex();
  const poems = getAllPoems();
  const res = [];
  for (let i = 0; i < poems.length; i++) {
    if (_normIndex[i].includes(q)) {
      res.push(poems[i]);
      if (res.length >= limit) break;
    }
  }
  return res;
}
