// PoemFooter.js — contextual action bar shown while reading a poem or browsing an author
import React from 'react';
import { TouchableOpacity, View, Text } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useBookmarks } from '../data/bookmarks';
import { useTheme, GUTTER } from '../theme';

function Bar({ children }) {
  const insets = useSafeAreaInsets();
  const { colors } = useTheme();
  return (
    <View
      style={{
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'space-between',
        paddingHorizontal: GUTTER,
        paddingTop: 12,
        paddingBottom: Math.max(insets.bottom, 12),
        borderTopWidth: 1,
        borderTopColor: colors.hairline,
        backgroundColor: colors.bg,
      }}
    >
      {children}
    </View>
  );
}

function BackButton({ onPress }) {
  const { colors, type } = useTheme();
  return (
    <TouchableOpacity onPress={onPress} hitSlop={{ top: 12, bottom: 12, left: 12, right: 12 }}
      style={{ flexDirection: 'row', alignItems: 'center', gap: 4 }}>
      <Ionicons name="chevron-back" size={24} color={colors.ink} />
      <Text style={[type.tabLabel, { color: colors.ink, fontSize: 15 }]}>Vissza</Text>
    </TouchableOpacity>
  );
}

function PoemFooter({ selectedAuthor, setSelectedAuthor, selectedPoem, setSelectedPoem }) {
  const { isBookmarked, toggle } = useBookmarks();
  const { colors } = useTheme();

  if (selectedPoem) {
    const saved = isBookmarked(selectedPoem.id);
    return (
      <Bar>
        <BackButton onPress={() => setSelectedPoem(null)} />
        <TouchableOpacity onPress={() => toggle(selectedPoem.id)} hitSlop={{ top: 12, bottom: 12, left: 12, right: 12 }}>
          <Ionicons
            name={saved ? 'bookmark' : 'bookmark-outline'}
            size={24}
            color={saved ? colors.accent : colors.inkFaint}
          />
        </TouchableOpacity>
      </Bar>
    );
  } else if (selectedAuthor) {
    return (
      <Bar>
        <BackButton onPress={() => setSelectedAuthor(null)} />
        <View />
      </Bar>
    );
  }
  return null;
}

export default PoemFooter;
