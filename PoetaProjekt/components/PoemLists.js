import React from 'react';
import { FlatList } from 'react-native';
import { getAllPoems } from '../data/poems';
import { PoemRow } from './Rows';
import AuthorList from './AuthorList';

export default function PoemLists({ viewMode, searchQuery, searchResults, setSelectedPoem, selectedAuthor, setSelectedAuthor }) {
  if (viewMode == 'poems') {
    return (
      <FlatList
        data={searchQuery === '' ? getAllPoems() : searchResults}
        keyExtractor={(item) => String(item.id)}
        renderItem={({ item }) => <PoemRow poem={item} onPress={() => setSelectedPoem(item)} />}
        initialNumToRender={12}
        keyboardShouldPersistTaps="handled"
      />
    );
  } else if (viewMode === 'authors') {
    return <AuthorList selectedAuthor={selectedAuthor}
                       setSelectedAuthor={setSelectedAuthor}
                       setSelectedPoem={setSelectedPoem}
                       searchQuery={searchQuery}
                       searchResults={searchResults} />
  }
}
