import React, { useState, useEffect, useRef } from 'react';
import { View, ActivityIndicator } from 'react-native';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { StatusBar } from 'expo-status-bar';
import { ThemeProvider, useTheme } from './theme';
import { loadPoems } from './data/poems';
import Header from './components/Header';
import TodaysPoemPage from './components/TodaysPoemPage';
import DiscoverPage from './components/DiscoverPage';
import AllPoemsPage from './components/AllPoemsPage';
import BookmarksPage from './components/BookmarksPage';
import PoemView from './components/PoemView';
import Footer from './components/Footer';
import PoemFooter from './components/PoemFooter';
import { BookmarksProvider } from './data/bookmarks';

export default function App() {
  return (
    <ThemeProvider>
      <SafeAreaProvider>
        <BookmarksProvider>
          <AppInner />
        </BookmarksProvider>
      </SafeAreaProvider>
    </ThemeProvider>
  );
}

function AppInner() {
  const { colors, mode } = useTheme();
  const [selectedPage, setSelected] = useState('today');
  const [selectedPoem, setSelectedPoem] = useState(null);
  const [selectedAuthor, setSelectedAuthor] = useState(null);
  const [viewMode, setViewMode] = useState('poems');
  const [searchQuery, setSearchQuery] = useState('');
  const [dataReady, setDataReady] = useState(false);
  // Lets programmatic navigation (e.g. tapping an author) change viewMode
  // without the reset effect below wiping the selection it just set.
  const skipViewModeReset = useRef(false);

  useEffect(() => {
    loadPoems().then(() => setDataReady(true));
  }, []);

  useEffect(() => {
    setSearchQuery('');
    if (skipViewModeReset.current) {
      skipViewModeReset.current = false;
      return;
    }
    setSelectedPoem(null);
    setSelectedAuthor(null);
  }, [viewMode]);

  useEffect(() => {
    setSearchQuery('');
  }, [selectedAuthor, selectedPoem]);

  // Jump from a poem to its author's collection.
  const goToAuthor = (author) => {
    setSelected('all');
    setSelectedPoem(null);
    setSelectedAuthor(author);
    setViewMode((prev) => {
      if (prev !== 'authors') skipViewModeReset.current = true;
      return 'authors';
    });
  };

  // Function to render content based on the selected page
  const renderPage = () => {
    // A selected poem opens the full-text reader from any page.
    if (selectedPoem) {
      return <PoemView selectedPoem={selectedPoem} onAuthorPress={goToAuthor} />;
    }
    switch (selectedPage) {
      case 'today':
        return <TodaysPoemPage />;
      case 'discover':
        return <DiscoverPage setSelectedPoem={setSelectedPoem} />;
      case 'all':
        return <AllPoemsPage selectedPoem={selectedPoem}
                             setSelectedPoem={setSelectedPoem}
                             selectedAuthor={selectedAuthor}
                             setSelectedAuthor={setSelectedAuthor}
                             viewMode={viewMode}
                             setViewMode={setViewMode}
                             searchQuery={searchQuery}
                             setSearchQuery={setSearchQuery} />;
      case 'bookmarks':
        return <BookmarksPage setSelectedPoem={setSelectedPoem} />;
      default:
        return null;
    }
  };

  const renderFooter = () => {
    if (selectedPoem || selectedAuthor) {
      return <PoemFooter selectedAuthor={selectedAuthor}
                         setSelectedAuthor={setSelectedAuthor}
                         selectedPoem={selectedPoem}
                         setSelectedPoem={setSelectedPoem} />;
    } else {
      return <Footer selectedPage={selectedPage} onSelectPage={setSelected} />;
    }
  }

  return (
    <View style={{ flex: 1, backgroundColor: colors.bg }}>
      <StatusBar style={mode === 'dark' ? 'light' : 'dark'} />
      <Header />
      {dataReady ? (
        <>
          {renderPage()}
          {renderFooter()}
        </>
      ) : (
        <View style={{ flex: 1, justifyContent: 'center', alignItems: 'center' }}>
          <ActivityIndicator color={colors.ink} />
        </View>
      )}
    </View>
  );
}
