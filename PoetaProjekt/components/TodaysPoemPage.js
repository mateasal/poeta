// TodaysPoemPage.js
import React, { useEffect, useState } from 'react';
import { ScrollView, Text } from 'react-native';
import { getTodaysPoem } from '../data/poems';
import { useTheme, GUTTER, space } from '../theme';

const HU_DATE = new Intl.DateTimeFormat('hu-HU', { year: 'numeric', month: 'long', day: 'numeric' });

export default function TodaysPoemPage() {
  const { colors, type } = useTheme();
  const [todaysPoem, setTodaysPoem] = useState(null);

  useEffect(() => {
    setTodaysPoem(getTodaysPoem());
  }, []);

  if (!todaysPoem) return null;

  return (
    <ScrollView
      style={{ flex: 1, backgroundColor: colors.bg }}
      contentContainerStyle={{ paddingHorizontal: GUTTER, paddingTop: space.xl, paddingBottom: space.xxxl }}
    >
      <Text style={type.kicker}>A mai vers · {HU_DATE.format(new Date())}</Text>
      <Text style={[type.author, { marginTop: space.md }]}>{todaysPoem.author}</Text>
      <Text style={[type.title, { marginTop: space.xs, marginBottom: space.xl }]}>{todaysPoem.title}</Text>
      <Text style={type.body}>{todaysPoem.text}</Text>
    </ScrollView>
  );
}
