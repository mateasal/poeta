import React, { useState, useRef } from 'react';
import { Text, View, FlatList, TouchableOpacity, ActivityIndicator } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { keywordSearch } from '../data/search';
import { semanticSearch } from '../data/semantic';
import { PoemRow, EmptyState } from './Rows';
import SearchField from './SearchField';
import { useTheme, GUTTER, space } from '../theme';

export default function DiscoverPage({ setSelectedPoem }) {
  const { colors } = useTheme();
  const [query, setQuery] = useState('');
  const [mode, setMode] = useState('keyword'); // 'keyword' | 'semantic'
  const [results, setResults] = useState([]);
  const [searching, setSearching] = useState(false);
  const [fellBack, setFellBack] = useState(false);
  const debounce = useRef(null);
  const latestQuery = useRef('');
  const latestMode = useRef('keyword');

  const runSearch = async (q, m) => {
    if (!q.trim()) {
      setResults([]);
      setFellBack(false);
      return;
    }
    setSearching(true);
    let res;
    let usedFallback = false;
    if (m === 'semantic') {
      res = await semanticSearch(q, 80);
      if (res === null) {
        res = keywordSearch(q); // no recognizable words -> keyword fallback
        usedFallback = true;
      }
    } else {
      res = keywordSearch(q);
    }
    // Ignore stale results if the query changed while we were searching.
    if (latestQuery.current !== q || latestMode.current !== m) return;
    setResults(res || []);
    setFellBack(usedFallback);
    setSearching(false);
  };

  const onChange = (text) => {
    setQuery(text);
    latestQuery.current = text;
    if (debounce.current) clearTimeout(debounce.current);
    debounce.current = setTimeout(() => runSearch(text, mode), 250);
  };

  const switchMode = (m) => {
    setMode(m);
    latestMode.current = m;
    runSearch(query, m);
  };

  const Pill = ({ value, label }) => {
    const active = mode === value;
    return (
      <TouchableOpacity
        onPress={() => switchMode(value)}
        activeOpacity={0.7}
        style={{
          paddingVertical: 7,
          paddingHorizontal: 16,
          borderRadius: 20,
          backgroundColor: active ? colors.accent : colors.bgSoft,
          borderWidth: 1,
          borderColor: active ? colors.accent : colors.hairline,
        }}
      >
        <Text style={{ color: active ? colors.onAccent : colors.inkSoft, fontWeight: '600', fontSize: 14 }}>
          {label}
        </Text>
      </TouchableOpacity>
    );
  };

  return (
    <View style={{ flex: 1, backgroundColor: colors.bg }}>
      <View style={{ flexDirection: 'row', gap: space.sm, paddingHorizontal: GUTTER, paddingTop: space.lg, paddingBottom: space.md }}>
        <Pill value="keyword" label="Kulcsszó" />
        <Pill value="semantic" label="Jelentés" />
      </View>

      <SearchField
        value={query}
        onChangeText={onChange}
        placeholder={mode === 'semantic' ? 'Téma, pl. szerelem, halál, tavasz…' : 'Cím, költő vagy szöveg…'}
      />

      {searching ? (
        <ActivityIndicator style={{ marginTop: space.xxl }} color={colors.ink} />
      ) : !query.trim() ? (
        <EmptyState
          icon={mode === 'semantic' ? 'sparkles-outline' : 'search-outline'}
          text={mode === 'semantic'
            ? 'Keress téma vagy hangulat szerint –\na jelentésükben rokon verseket találja meg.'
            : 'Keress versek címe, költője\nvagy szövege alapján.'}
        />
      ) : results.length === 0 ? (
        <EmptyState icon="search-outline" text="Nincs találat." />
      ) : (
        <FlatList
          data={results}
          keyExtractor={(item) => String(item.id)}
          renderItem={({ item }) => <PoemRow poem={item} onPress={() => setSelectedPoem(item)} />}
          keyboardShouldPersistTaps="handled"
          ListHeaderComponent={
            fellBack ? (
              <Text style={{ paddingHorizontal: GUTTER, paddingVertical: space.sm, color: colors.inkFaint, fontSize: 13 }}>
                Nincs jelentés-alapú találat – kulcsszavas keresés.
              </Text>
            ) : null
          }
        />
      )}
    </View>
  );
}
