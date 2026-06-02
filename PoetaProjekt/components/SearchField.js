// Shared search input used by the Discover and All Poems screens.
import React from 'react';
import { View, TextInput, TouchableOpacity } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useTheme, GUTTER, space } from '../theme';

export default function SearchField({ value, onChangeText, placeholder }) {
  const { colors } = useTheme();
  return (
    <View style={{ paddingHorizontal: GUTTER, paddingBottom: space.md }}>
      <View
        style={{
          flexDirection: 'row',
          alignItems: 'center',
          gap: space.sm,
          backgroundColor: colors.bgSoft,
          borderWidth: 1,
          borderColor: colors.hairline,
          borderRadius: 12,
          paddingHorizontal: space.md,
          height: 44,
        }}
      >
        <Ionicons name="search" size={18} color={colors.inkFaint} />
        <TextInput
          style={{ flex: 1, fontSize: 16, color: colors.ink }}
          placeholder={placeholder}
          placeholderTextColor={colors.inkFaint}
          value={value}
          onChangeText={onChangeText}
          autoCorrect={false}
          returnKeyType="search"
        />
        {value.length > 0 ? (
          <TouchableOpacity onPress={() => onChangeText('')} hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}>
            <Ionicons name="close-circle" size={18} color={colors.inkFaint} />
          </TouchableOpacity>
        ) : null}
      </View>
    </View>
  );
}
