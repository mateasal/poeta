// Central design system — warm, muted palette (Claude-inspired "paper" tones)
// with light + dark modes, exposed via a ThemeProvider / useTheme() hook so the
// whole app re-themes at runtime.
import React, { createContext, useContext, useEffect, useMemo, useState } from 'react';
import { Platform, useColorScheme } from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';

const STORAGE_KEY = 'poeta:theme';

// 4-based spacing scale (mode-independent).
export const space = { xs: 4, sm: 8, md: 12, lg: 16, xl: 20, xxl: 28, xxxl: 40 };
export const serif = Platform.select({ ios: 'Georgia', android: 'serif', default: 'Georgia, serif' });
export const GUTTER = space.xl;

// "Nyugat" — homage to the 1908–1941 Hungarian literary journal: aged cream
// paper, black ink, and the journal's warm brick-red masthead accent.
const light = {
  mode: 'light',
  ink: '#23201A',      // warm near-black ink
  inkSoft: '#5F584B',  // sepia secondary text
  inkFaint: '#9C9483', // metadata / captions
  hairline: '#E4DAC4', // aged-paper hairline
  bg: '#F2EBD8',       // aged cream paper
  bgSoft: '#E9DFC7',   // deeper cream for fields / pills
  accent: '#A93B2D',   // Nyugat brick red (masthead, links, primary actions)
  onAccent: '#F4EEDD', // cream text on red
};

const dark = {
  mode: 'dark',
  ink: '#ECE4D5',      // warm parchment text
  inkSoft: '#ADA593',
  inkFaint: '#787061',
  hairline: '#352D25',
  bg: '#1E1A16',       // warm near-black
  bgSoft: '#29231D',   // lifted sepia surface
  accent: '#CB5A46',   // brighter brick red for dark bg
  onAccent: '#1A1410', // dark text on red
};

export const palettes = { light, dark };

// Text styles derived from the active palette.
export function makeType(c) {
  return {
    masthead: { fontFamily: serif, fontSize: 28, fontWeight: '700', color: c.ink, letterSpacing: 0.3 },
    title: { fontFamily: serif, fontSize: 27, fontWeight: '700', color: c.ink, lineHeight: 33 },
    listTitle: { fontFamily: serif, fontSize: 19, fontWeight: '600', color: c.ink, lineHeight: 24 },
    body: { fontFamily: serif, fontSize: 19, lineHeight: 32, color: c.ink },
    author: { fontSize: 16, fontWeight: '500', color: c.inkSoft },
    kicker: { fontSize: 12, fontWeight: '700', color: c.inkFaint, letterSpacing: 1.2, textTransform: 'uppercase' },
    meta: { fontSize: 13, color: c.inkFaint },
    tabLabel: { fontSize: 11, fontWeight: '600', letterSpacing: 0.2 },
  };
}

const ThemeContext = createContext(null);

export function ThemeProvider({ children }) {
  const system = useColorScheme(); // 'light' | 'dark' | null
  const [override, setOverride] = useState(null); // null = follow system

  useEffect(() => {
    AsyncStorage.getItem(STORAGE_KEY).then((v) => {
      if (v === 'light' || v === 'dark') setOverride(v);
    }).catch(() => {});
  }, []);

  const mode = override || system || 'light';
  const colors = palettes[mode];
  const type = useMemo(() => makeType(colors), [mode]);

  const toggle = () => {
    const next = mode === 'dark' ? 'light' : 'dark';
    setOverride(next);
    AsyncStorage.setItem(STORAGE_KEY, next).catch(() => {});
  };

  const value = useMemo(() => ({ colors, type, mode, toggle }), [colors, type, mode]);
  return <ThemeContext.Provider value={value}>{children}</ThemeContext.Provider>;
}

export function useTheme() {
  const ctx = useContext(ThemeContext);
  if (!ctx) throw new Error('useTheme must be used within ThemeProvider');
  return ctx;
}
