import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { router } from 'expo-router';
import { CalendarBlank, GearSix } from 'phosphor-react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { CycleRing, Legend } from '../../components/CycleRing';
import { HeroBackground } from '../../components/HeroBackground';
import { ComingUp, LogTiles, SectionTitle } from '../../components/TodayCards';
import { WeekStrip } from '../../components/WeekStrip';
import { sampleSettings } from '../../lib/sample';
import { fonts, space, useTheme } from '../../theme';

const MONTHS = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];

export default function Today() {
  const { c } = useTheme();
  const insets = useSafeAreaInsets();
  const today = new Date();
  const settings = sampleSettings(today);

  return (
    <View style={[styles.screen, { backgroundColor: c.surface100 }]}>
      <HeroBackground />
      <ScrollView contentContainerStyle={{ paddingTop: insets.top, paddingBottom: space.s6 }}>
        <View style={styles.header}>
          <View>
            <Text accessibilityRole="header" style={[styles.h1, { color: c.ink }]}>Cyra</Text>
            <Text style={[styles.sub, { color: c.heroText }]}>
              {MONTHS[today.getMonth()]} {today.getFullYear()}
            </Text>
          </View>
          <View style={styles.actions}>
            <GlassButton label="Open calendar" onPress={() => router.navigate('/calendar')}>
              <CalendarBlank size={20} color={c.heroText} weight="duotone" />
            </GlassButton>
            <GlassButton label="Settings" onPress={() => router.navigate('/me')}>
              <GearSix size={20} color={c.heroText} weight="duotone" />
            </GlassButton>
          </View>
        </View>

        <View style={styles.week}>
          <WeekStrip settings={settings} today={today} />
        </View>
        <View style={{ paddingTop: 12 }}>
          <CycleRing settings={settings} today={today} />
        </View>
        <View style={{ paddingTop: 8 }}>
          <Legend />
        </View>

        <SectionTitle>Coming up</SectionTitle>
        <ComingUp settings={settings} today={today} />
        <LogTiles symptoms="Cramps, tired" />
      </ScrollView>
    </View>
  );
}

function GlassButton({ label, onPress, children }: { label: string; onPress: () => void; children: React.ReactNode }) {
  const { c } = useTheme();
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={label}
      onPress={onPress}
      hitSlop={3}
      style={[styles.glass, { backgroundColor: c.glass }]}
    >
      {children}
    </Pressable>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1 },
  header: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', paddingHorizontal: space.s5, paddingTop: 10 },
  h1: { fontFamily: fonts.display, fontSize: 26, lineHeight: 30 },
  sub: { fontFamily: fonts.sansBold, fontSize: 12, lineHeight: 16, marginTop: 3 },
  actions: { flexDirection: 'row', gap: space.s2 },
  glass: { width: 38, height: 38, borderRadius: 19, alignItems: 'center', justifyContent: 'center' },
  week: { paddingHorizontal: 18, paddingTop: 12 },
});
