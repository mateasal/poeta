import React from 'react';
import { ScrollView, Text, TouchableOpacity, View } from 'react-native';
import { useTheme, GUTTER, space } from '../theme';

export default function PoemView({ selectedPoem, onAuthorPress }) {
  const { colors, type } = useTheme();
  if (!selectedPoem) return null;
  return (
    <ScrollView
      style={{ flex: 1, backgroundColor: colors.bg }}
      contentContainerStyle={{ paddingHorizontal: GUTTER, paddingTop: space.xxl, paddingBottom: space.xxxl }}
    >
      <TouchableOpacity disabled={!onAuthorPress} onPress={() => onAuthorPress?.(selectedPoem.author)}>
        <Text style={[type.author, onAuthorPress && { color: colors.accent }]}>
          {selectedPoem.author}
        </Text>
      </TouchableOpacity>
      <Text style={[type.title, { marginTop: space.xs, marginBottom: space.xl }]}>
        {selectedPoem.title}
      </Text>
      <Text style={type.body}>{selectedPoem.text}</Text>
      {selectedPoem.century ? (
        <View style={{ marginTop: space.xxl, borderTopWidth: 1, borderTopColor: colors.hairline, paddingTop: space.lg }}>
          <Text style={type.kicker}>{selectedPoem.century}</Text>
        </View>
      ) : null}
    </ScrollView>
  );
}
