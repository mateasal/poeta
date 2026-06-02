import React from 'react';
import { Text, View, TouchableOpacity } from 'react-native';
import { getAllPoems, getAuthors, getPoemsByAuthor } from '../data/poems';
import { normalize } from '../data/search';
import SearchField from './SearchField';
import { useTheme, GUTTER, space } from '../theme';

export default function PoemsNavigationHeader({ viewMode, setViewMode, selectedAuthor, searchQuery, setSearchQuery, setSearchResults }) {
  const { colors, mode } = useTheme();

  const handleSearch = (query) => {
    setSearchQuery(query);
    const q = normalize(query);
    if (viewMode === 'poems') {
      setSearchResults(getAllPoems().filter((poem) =>
        normalize(poem.author).includes(q) || normalize(poem.title).includes(q)
      ));
    } else if (viewMode === 'authors' && selectedAuthor == null) {
      setSearchResults(getAuthors().filter((author) => normalize(author).includes(q)));
    } else if (viewMode === 'authors' && selectedAuthor) {
      setSearchResults(getPoemsByAuthor(selectedAuthor).filter((poem) =>
        normalize(poem.title).includes(q)
      ));
    }
  };

  const Segment = ({ value, label }) => {
    const active = viewMode === value;
    return (
      <TouchableOpacity
        onPress={() => setViewMode(value)}
        activeOpacity={0.8}
        style={{
          flex: 1,
          alignItems: 'center',
          paddingVertical: 7,
          borderRadius: 8,
          backgroundColor: active ? (mode === 'dark' ? colors.hairline : colors.bg) : 'transparent',
          shadowColor: '#000',
          shadowOpacity: active && mode === 'light' ? 0.08 : 0,
          shadowRadius: 3,
          shadowOffset: { width: 0, height: 1 },
          elevation: active && mode === 'light' ? 1 : 0,
        }}
      >
        <Text style={{ fontSize: 14, fontWeight: '600', color: active ? colors.ink : colors.inkFaint }}>
          {label}
        </Text>
      </TouchableOpacity>
    );
  };

  return (
    <View style={{ backgroundColor: colors.bg }}>
      <View
        style={{
          flexDirection: 'row',
          marginHorizontal: GUTTER,
          marginTop: space.lg,
          marginBottom: space.md,
          padding: 3,
          borderRadius: 10,
          backgroundColor: colors.bgSoft,
          borderWidth: 1,
          borderColor: colors.hairline,
        }}
      >
        <Segment value="poems" label="Versek" />
        <Segment value="authors" label="Költők" />
      </View>
      <SearchField value={searchQuery} onChangeText={handleSearch} placeholder="Keresés…" />
    </View>
  );
}
