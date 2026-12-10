import { ScrollView, StyleSheet, Text, View } from 'react-native';
import { router } from 'expo-router';
import { Bed, Cloud, FileText, Fire, MoonStars } from 'phosphor-react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { CycleBars } from '../components/CycleBars';
import { HeroBackground } from '../components/HeroBackground';
import { MoonArt } from '../components/Illustrations';
import { BackHeader, Button, Card, Section, Switch, Well, useText, type WellTone } from '../components/ui';
import { summarize, weekCount } from '../lib/insights';
import { useStore } from '../lib/store';
import { space, useTheme } from '../theme';

const ITEMS: { name: string; unit: [string, string]; icon: typeof Fire; tone: WellTone }[] = [
  { name: 'Hot flashes', unit: ['day', 'days'], icon: Fire, tone: 'follicular' },
  { name: 'Night sweats', unit: ['night', 'nights'], icon: MoonStars, tone: 'luteal' },
  { name: 'Poor sleep', unit: ['night', 'nights'], icon: Bed, tone: 'luteal' },
  { name: 'Brain fog', unit: ['day', 'days'], icon: Cloud, tone: 'period' },
];

export default function Perimenopause() {
  const { c, shadow } = useTheme();
  const t = useText();
  const insets = useSafeAreaInsets();
  const { model, data, setPrefs } = useStore();
  const sum = summarize(model);
  const today = new Date();

  return (
    <View style={{ flex: 1, backgroundColor: c.surface100 }}>
      <HeroBackground />
      <ScrollView contentContainerStyle={{ paddingTop: insets.top, paddingBottom: space.s6 }}>
        <BackHeader title="Insights" />
        <View style={styles.title}>
          <MoonArt size={64} />
          <View style={{ flex: 1 }}>
            <Text accessibilityRole="header" style={t.h1}>Perimenopause</Text>
            <Text style={t.sub}>{data.prefs.perimenopause ? 'Mode on · tracking changes over time' : 'Mode off'}</Text>
          </View>
          <Switch label="Perimenopause mode" value={data.prefs.perimenopause} onChange={(v) => setPrefs({ perimenopause: v })} />
        </View>

        <View style={styles.pad}>
          <Card>
            <Section right={<Text style={t.t2}>Last 6 cycles</Text>}>Cycle length</Section>
            {sum.cycles.length ? (
              <>
                <CycleBars cycles={model.cycles} />
                <Text style={[t.body, { fontSize: 13, lineHeight: 19, marginTop: 10 }]}>
                  Your cycles ranged from {sum.minCycle} to {sum.maxCycle} days. Changes like this are common in perimenopause. If bleeding is very heavy or comes after a year without periods, see a clinician.
                </Text>
              </>
            ) : (
              <Text style={[t.body, { fontSize: 14 }]}>Log two or more periods to see your cycle lengths here.</Text>
            )}
          </Card>
        </View>

        <View style={[styles.pad, { paddingTop: 16 }]}>
          <Section>This week</Section>
          <View style={styles.grid}>
            {ITEMS.map((it) => {
              const n = weekCount(data.logs, it.name, today);
              return (
                <View key={it.name} style={[styles.tile, { backgroundColor: c.surfaceRaised, boxShadow: shadow.card }]}>
                  <Well icon={it.icon} tone={it.tone} />
                  <View>
                    <Text style={t.t1}>{it.name}</Text>
                    <Text style={t.t2}>{n === 0 ? 'None logged' : `${n} ${it.unit[n === 1 ? 0 : 1]}`}</Text>
                  </View>
                </View>
              );
            })}
          </View>
        </View>

        <View style={styles.pad}>
          <Button variant="secondary" icon={FileText} label="Add to doctor report" onPress={() => router.push('/report')} />
        </View>
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  title: { flexDirection: 'row', alignItems: 'center', gap: 14, paddingHorizontal: space.s5, paddingTop: 14 },
  pad: { paddingHorizontal: space.s4, paddingTop: 12 },
  grid: { flexDirection: 'row', flexWrap: 'wrap', gap: space.s3 },
  tile: { width: '48%', flexGrow: 1, borderRadius: 18, paddingVertical: 9, paddingHorizontal: 11, flexDirection: 'row', alignItems: 'center', gap: 9 },
});
