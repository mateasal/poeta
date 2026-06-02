import React from 'react';
import { FlatList } from 'react-native';
import { getAuthors, getPoemsByAuthor } from '../data/poems';
import { PoemRow, AuthorRow } from './Rows';

export default function AuthorList({ selectedAuthor, setSelectedAuthor, setSelectedPoem, searchQuery, searchResults }) {
  if (selectedAuthor) {
    const dataToDisplay = searchQuery === '' ? getPoemsByAuthor(selectedAuthor) : searchResults;
    return (
      <FlatList
        data={dataToDisplay}
        keyExtractor={(item) => String(item.id)}
        renderItem={({ item }) => (
          <PoemRow poem={item} showAuthor={false} onPress={() => setSelectedPoem(item)} />
        )}
        initialNumToRender={12}
        keyboardShouldPersistTaps="handled"
      />
    );
  } else {
    const dataToDisplay = searchQuery === '' ? getAuthors() : searchResults;
    return (
      <FlatList
        data={dataToDisplay}
        keyExtractor={(item, index) => index.toString()}
        renderItem={({ item }) => <AuthorRow name={item} onPress={() => setSelectedAuthor(item)} />}
        initialNumToRender={12}
        keyboardShouldPersistTaps="handled"
      />
    );
  }
}
