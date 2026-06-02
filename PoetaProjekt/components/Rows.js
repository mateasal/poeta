// Shared list-row components so every list in the app (all poems, search
// results, an author's works, bookmarks) renders identically.
import React from 'react';
import { TouchableOpacity, Text, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useTheme, GUTTER, space } from '../theme';

function useRowBase() {
  const { colors } = useTheme();
  return {
    paddingVertical: space.lg,
    paddingHorizontal: GUTTER,
    borderBottomWidth: 1,
    borderBottomColor: colors.hairline,
    backgroundColor: colors.bg,
  };
}

// A poem: poet name as an uppercase kicker over a serif title.
export function PoemRow({ poem, onPress, showAuthor = true }) {
  const { type } = useTheme();
  return (
    <TouchableOpacity style={useRowBase()} onPress={onPress} activeOpacity={0.6}>
      {showAuthor ? <Text style={type.kicker}>{poem.author}</Text> : null}
      <Text style={[type.listTitle, showAuthor && { marginTop: 3 }]} numberOfLines={2}>
        {poem.title}
      </Text>
    </TouchableOpacity>
  );
}

// An author: name with a chevron affordance.
export function AuthorRow({ name, onPress }) {
  const { colors, type } = useTheme();
  return (
    <TouchableOpacity
      style={[useRowBase(), { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' }]}
      onPress={onPress}
      activeOpacity={0.6}
    >
      <Text style={type.listTitle}>{name}</Text>
      <Ionicons name="chevron-forward" size={18} color={colors.inkFaint} />
    </TouchableOpacity>
  );
}

// Centered empty / placeholder state.
export function EmptyState({ icon, text }) {
  const { colors, type } = useTheme();
  return (
    <View style={{ flex: 1, justifyContent: 'center', alignItems: 'center', padding: space.xxxl }}>
      {icon ? <Ionicons name={icon} size={40} color={colors.hairline} style={{ marginBottom: space.lg }} /> : null}
      <Text style={{ ...type.meta, textAlign: 'center', lineHeight: 20 }}>{text}</Text>
    </View>
  );
}
