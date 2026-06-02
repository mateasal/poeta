# Poéta — App

The React Native / Expo app for the Poéta Hungarian poetry reader.

## Stack

- **Expo SDK 51** · React Native 0.74
- **@expo/vector-icons** (Ionicons) for UI icons
- **react-native-safe-area-context** for notch/edge insets
- **@react-native-async-storage/async-storage** for bookmark persistence
- **expo-asset + expo-file-system** for runtime data loading

## Running locally

```bash
cd PoetaProjekt
npm install

# Fast web dev loop (no native build needed):
npx expo start --web

# Native dev client (iOS or Android — requires Expo account + prebuild):
npx expo prebuild
npx expo run:ios   # or run:android
```

> **Note:** The web target (`--web`) is the fastest way to iterate. All features work on web except Firebase (deferred for a future release). Native builds require a custom dev client because the app uses `@react-native-firebase/*`.

## Project structure

```
PoetaProjekt/
├── App.js                  # Root: ThemeProvider, SafeAreaProvider, BookmarksProvider, navigation
├── theme.js                # Design system: color palettes (light/dark), spacing, typography
├── components/
│   ├── Header.js           # Nyugat-style masthead with dark mode toggle
│   ├── Footer.js           # Icon tab bar (Mai vers / Felfedezés / Minden vers / Könyvjelzők)
│   ├── PoemFooter.js       # Reader action bar (back + bookmark)
│   ├── TodaysPoemPage.js   # Daily poem (deterministic by date)
│   ├── DiscoverPage.js     # Keyword + semantic search
│   ├── AllPoemsPage.js     # Browse all poems / poets
│   ├── BookmarksPage.js    # Saved poems
│   ├── PoemView.js         # Full-text poem reader
│   ├── AuthorList.js       # Poet list + per-poet poem list
│   ├── PoemLists.js        # Poem list (used by AllPoemsPage)
│   ├── PoemsNavigationHeader.js  # Versek/Költők segmented control + search
│   ├── Rows.js             # Shared list row components (PoemRow, AuthorRow, EmptyState)
│   └── SearchField.js      # Shared rounded search input
├── data/
│   ├── poems.js            # Corpus loader (loadPoems, getAllPoems, getTodaysPoem, …)
│   ├── search.js           # normalize() + keywordSearch() — accent-insensitive Hungarian
│   ├── semantic.js         # Offline semantic search (int8 vectors, cosine similarity)
│   ├── bookmarks.js        # BookmarksProvider + useBookmarks() hook
│   └── assetLoader.js      # Runtime JSON asset loader (web: fetch; native: FileSystem)
├── assets/
│   ├── data/
│   │   ├── poems.bin       # 13,362 poems as JSON (22 MB, loaded at runtime)
│   │   └── semantic.bin    # Word2Vec doc vectors + word table (9 MB, lazy-loaded)
│   └── *.png               # App icon, splash, favicon
└── scripts/
    ├── build_app_data.py   # Regenerate poems.bin from the Python corpus CSV
    └── build_semantic.py   # Regenerate semantic.bin from the Word2Vec model
```

## Regenerating the data

The `.bin` files in `assets/data/` are committed and ready to use. If you add new poems or retrain the model, run from `PoetPython/`:

```bash
cd ../PoetPython
python export/build_app_data.py    # → PoetaProjekt/assets/data/poems.bin
python export/build_semantic.py    # → PoetaProjekt/assets/data/semantic.bin
```

See [`PoetPython/README.md`](../PoetPython/README.md) for prerequisites.

## Design

The app uses a *Nyugat*-inspired visual identity: aged cream paper in light mode, warm near-black in dark mode, with a brick-red accent echoing the journal's cover. All design tokens live in `theme.js` — to re-theme the whole app, edit only the two palette objects there.

## Firebase / accounts

Firebase is configured (`app.json`, `creds/`) but deferred to a future release. When ready:
1. Add `@react-native-firebase/app`, `@react-native-firebase/auth`, `@react-native-firebase/crashlytics` back to `package.json`
2. Restore the plugins in `app.json`
3. Run `npx expo prebuild` to regenerate the native folders
