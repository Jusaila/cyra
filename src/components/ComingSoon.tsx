import { StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { fonts, space, useTheme } from '../theme';
import { HeroBackground } from './HeroBackground';

/** Placeholder for screens that are designed but not built yet. */
export function ComingSoon({ title, body }: { title: string; body: string }) {
  const { c } = useTheme();
  const insets = useSafeAreaInsets();
  return (
    <View style={[styles.screen, { backgroundColor: c.surface100, paddingTop: insets.top + 10 }]}>
      <HeroBackground />
      <Text accessibilityRole="header" style={[styles.h1, { color: c.ink }]}>{title}</Text>
      <Text style={[styles.body, { color: c.inkMuted }]}>{body}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, paddingHorizontal: space.s5 },
  h1: { fontFamily: fonts.display, fontSize: 26, lineHeight: 30 },
  body: { fontFamily: fonts.sans, fontSize: 15, lineHeight: 22, marginTop: space.s2 },
});
