// Bookmark state, persisted locally with AsyncStorage and shared via context so
// the save button (PoemFooter) and the Bookmarks page stay in sync.
import React, { createContext, useContext, useEffect, useState, useCallback } from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';

const STORAGE_KEY = 'poeta:bookmarks';
const BookmarksContext = createContext(null);

export function BookmarksProvider({ children }) {
  const [ids, setIds] = useState([]); // array of poem ids, newest first
  const [loaded, setLoaded] = useState(false);

  useEffect(() => {
    AsyncStorage.getItem(STORAGE_KEY)
      .then((raw) => {
        if (raw) setIds(JSON.parse(raw));
      })
      .catch(() => {})
      .finally(() => setLoaded(true));
  }, []);

  const persist = useCallback((next) => {
    setIds(next);
    AsyncStorage.setItem(STORAGE_KEY, JSON.stringify(next)).catch(() => {});
  }, []);

  const isBookmarked = useCallback((id) => ids.includes(id), [ids]);

  const toggle = useCallback(
    (id) => {
      persist(ids.includes(id) ? ids.filter((x) => x !== id) : [id, ...ids]);
    },
    [ids, persist]
  );

  return (
    <BookmarksContext.Provider value={{ ids, loaded, isBookmarked, toggle }}>
      {children}
    </BookmarksContext.Provider>
  );
}

export function useBookmarks() {
  const ctx = useContext(BookmarksContext);
  if (!ctx) throw new Error('useBookmarks must be used within BookmarksProvider');
  return ctx;
}
