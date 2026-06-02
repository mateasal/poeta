// Header.js — editorial masthead with a light/dark toggle
import React from 'react';
import { View, Text, TouchableOpacity } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useTheme, GUTTER } from '../theme';

function Header() {
  const insets = useSafeAreaInsets();
  const { colors, type, mode, toggle } = useTheme();
  return (
    <View
      style={{
        paddingTop: insets.top + 12,
        paddingBottom: 14,
        backgroundColor: colors.bg,
        borderBottomWidth: 1,
        borderBottomColor: colors.hairline,
        justifyContent: 'center',
        alignItems: 'center',
      }}
    >
      <Text style={[type.masthead, { color: colors.accent }]}>Poéta</Text>

      {/* Light / dark toggle */}
      <TouchableOpacity
        onPress={toggle}
        style={{ position: 'absolute', left: GUTTER, bottom: 10 }}
        hitSlop={{ top: 12, bottom: 12, left: 12, right: 12 }}
      >
        <Ionicons name={mode === 'dark' ? 'sunny-outline' : 'moon-outline'} size={24} color={colors.inkSoft} />
      </TouchableOpacity>

      {/* Profile (placeholder until accounts land) */}
      <TouchableOpacity
        style={{ position: 'absolute', right: GUTTER, bottom: 10 }}
        hitSlop={{ top: 12, bottom: 12, left: 12, right: 12 }}
      >
        <Ionicons name="person-circle-outline" size={28} color={colors.inkSoft} />
      </TouchableOpacity>
    </View>
  );
}

export default Header;
