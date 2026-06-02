// Central access point for the bundled poem corpus (13,362 poems, 50 poets).
// The data is loaded once at startup from a bundled asset (not inlined into the
// JS bundle); call loadPoems() before using the synchronous getters below.
import { loadJsonAsset } from './assetLoader';

let allPoems = [];
let byId = new Map();
let _authors = null;
let _byAuthor = null;
let _loaded = false;
let _loadingPromise = null;

export function isLoaded() {
  return _loaded;
}

// Loads the corpus once. Safe to call multiple times (returns the same promise).
export function loadPoems() {
  if (_loadingPromise) return _loadingPromise;
  _loadingPromise = loadJsonAsset(require('../assets/data/poems.bin')).then((data) => {
    allPoems = data;
    byId = new Map(data.map((p) => [p.id, p]));
    _loaded = true;
  });
  return _loadingPromise;
}

export function getAllPoems() {
  return allPoems;
}

export function getPoemById(id) {
  return byId.get(id);
}

// Unique author names, alphabetical (Hungarian locale).
export function getAuthors() {
  if (_authors === null) {
    _authors = [...new Set(allPoems.map((p) => p.author))].sort((a, b) =>
      a.localeCompare(b, 'hu')
    );
  }
  return _authors;
}

// Poems for one author, keyed by author name.
function authorIndex() {
  if (_byAuthor === null) {
    _byAuthor = new Map();
    for (const p of allPoems) {
      if (!_byAuthor.has(p.author)) _byAuthor.set(p.author, []);
      _byAuthor.get(p.author).push(p);
    }
  }
  return _byAuthor;
}

export function getPoemsByAuthor(author) {
  return authorIndex().get(author) || [];
}

// Deterministic "poem of the day": stable for a given calendar day.
function hashString(str) {
  let h = 0;
  for (let i = 0; i < str.length; i++) {
    h = (h * 31 + str.charCodeAt(i)) | 0;
  }
  return Math.abs(h);
}

export function getTodaysPoem(date = new Date()) {
  if (allPoems.length === 0) return null;
  const key = `${date.getFullYear()}-${date.getMonth() + 1}-${date.getDate()}`;
  const index = hashString(key) % allPoems.length;
  return allPoems[index];
}
