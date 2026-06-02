import React from 'react';
import { FlatList } from 'react-native';
import { useBookmarks } from '../data/bookmarks';
import { getPoemById } from '../data/poems';
import { PoemRow, EmptyState } from './Rows';

export default function BookmarksPage({ setSelectedPoem }) {
  const { ids, loaded } = useBookmarks();

  if (!loaded) return null;

  if (ids.length === 0) {
    return (
      <EmptyState
        icon="bookmark-outline"
        text={'Még nincs elmentett vers.\nA versek alján a könyvjelző ikonra koppintva mentheted el őket.'}
      />
    );
  }

  const poems = ids.map(getPoemById).filter(Boolean);

  return (
    <FlatList
      style={{ flex: 1 }}
      data={poems}
      keyExtractor={(item) => String(item.id)}
      renderItem={({ item }) => <PoemRow poem={item} onPress={() => setSelectedPoem(item)} />}
    />
  );
}
