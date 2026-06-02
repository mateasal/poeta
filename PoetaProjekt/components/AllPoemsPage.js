import React, { useState } from 'react';
import { View } from 'react-native';
import PoemLists from './PoemLists';
import PoemsNavigationHeader from './PoemsNavigationHeader';

// Content component for All Poems page. (The full-text reader is handled by
// App when a poem is selected, so this only renders the browse/search lists.)
export default function AllPoemsPage({ setSelectedPoem, selectedAuthor, setSelectedAuthor, viewMode, setViewMode, searchQuery, setSearchQuery }) {
  const [searchResults, setSearchResults] = useState([]);

  return (
    <View style={{ flex: 1 }}>
      <PoemsNavigationHeader viewMode={viewMode}
                             setViewMode={setViewMode}
                             selectedAuthor={selectedAuthor}
                             searchQuery={searchQuery}
                             setSearchQuery={setSearchQuery}
                             setSearchResults={setSearchResults} />
      <PoemLists viewMode={viewMode}
                 searchQuery={searchQuery}
                 searchResults={searchResults}
                 setSelectedPoem={setSelectedPoem}
                 selectedAuthor={selectedAuthor}
                 setSelectedAuthor={setSelectedAuthor} />
    </View>
  );
}
