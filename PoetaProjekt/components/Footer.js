// Footer.js — bottom tab bar with icons
import React from 'react';
import { TouchableOpacity, Text, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useTheme } from '../theme';

const TABS = [
  { key: 'today', label: 'Mai vers', icon: 'sunny' },
  { key: 'discover', label: 'Felfedezés', icon: 'search' },
  { key: 'all', label: 'Minden vers', icon: 'book' },
  { key: 'bookmarks', label: 'Könyvjelzők', icon: 'bookmark' },
];

function Footer({ selectedPage, onSelectPage }) {
  const insets = useSafeAreaInsets();
  const { colors, type } = useTheme();
  return (
    <View
      style={{
        flexDirection: 'row',
        backgroundColor: colors.bg,
        borderTopWidth: 1,
        borderTopColor: colors.hairline,
        paddingTop: 10,
        paddingBottom: Math.max(insets.bottom, 12),
      }}
    >
      {TABS.map((tab) => {
        const active = selectedPage === tab.key;
        const tint = active ? colors.ink : colors.inkFaint;
        return (
          <TouchableOpacity
            key={tab.key}
            onPress={() => onSelectPage(tab.key)}
            style={{ flex: 1, alignItems: 'center', gap: 4 }}
            activeOpacity={0.7}
          >
            <Ionicons name={active ? tab.icon : `${tab.icon}-outline`} size={23} color={tint} />
            <Text style={[type.tabLabel, { color: tint }]}>{tab.label}</Text>
          </TouchableOpacity>
        );
      })}
    </View>
  );
}

export default Footer;
