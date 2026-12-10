import { ScrollView, StyleSheet, Text, View } from 'react-native';
import { router } from 'expo-router';
import { FileText, MoonStars } from 'phosphor-react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { CycleBars } from '../../components/CycleBars';
import { HeroBackground } from '../../components/HeroBackground';
import { Stat } from '../../components/Stat';
import { Card, List, Row, Section, Switch, useText } from '../../components/ui';
import { summarize, topSymptoms } from '../../lib/insights';
import { useStore } from '../../lib/store';
import { space, useTheme } from '../../theme';

export default function Insights() {
  const { c } = useTheme();
  const t = useText();
  const insets = useSafeAreaInsets();
  const { model, data, setPrefs } = useStore();
  const sum = summarize(model);
  const top = topSymptoms(data.logs);
  const dash = '–';

  return (
    <View style={{ flex: 1, backgroundColor: c.surface100 }}>
      <HeroBackground />
      <ScrollView contentContainerStyle={{ paddingTop: insets.top, paddingBottom: space.s6 }}>
        <View style={styles.header}>
          <Text accessibilityRole="header" style={t.h1}>Insights</Text>
          <Text style={t.sub}>From what you've logged on this phone</Text>
        </View>

        <View style={[styles.pad, styles.stats]}>
          <Stat value={sum.avgCycle ? String(sum.avgCycle) : dash} unit={sum.avgCycle ? 'd' : undefined} label="Avg cycle" />
          <Stat value={sum.minCycle ? `${sum.minCycle}${dash}${sum.maxCycle}` : dash} label="Range" />
          <Stat value={sum.avgPeriod ? String(sum.avgPeriod) : dash} unit={sum.avgPeriod ? 'd' : undefined} label="Avg period" />
        </View>

        <View style={styles.pad}>
          <Card>
            <Section right={<Text style={t.t2}>Last {Math.min(6, sum.cycles.length) || 6} cycles</Text>}>Cycle length</Section>
            {sum.cycles.length >= 1 ? (
              <>
                <CycleBars cycles={model.cycles} />
                <Text style={[t.body, { fontSize: 13, lineHeight: 19, marginTop: 10 }]}>
                  {sum.minCycle === sum.maxCycle
                    ? `Your last cycle was ${sum.minCycle} days.`
                    : `Your cycles ranged from ${sum.minCycle} to ${sum.maxCycle} days. Most cycles last 24 to 35 days; talk to a clinician if yours often fall outside that.`}
                </Text>
              </>
            ) : (
              <Text style={[t.body, { fontSize: 14, lineHeight: 20 }]}>
                Log at least two periods on the calendar to see how long your cycles are.
              </Text>
            )}
          </Card>
        </View>

        {top.length ? (
          <View style={styles.pad}>
            <Card>
              <Section>Most logged symptoms</Section>
              <View style={{ gap: 8 }}>
                {top.map((s) => (
                  <View key={s.name} style={styles.hrow}>
                    <Text style={[t.t2, { width: 84, color: c.ink }]}>{s.name}</Text>
                    <View style={[styles.hbar, { backgroundColor: c.surface200 }]}>
                      <View style={{ width: `${s.pct}%`, height: '100%', borderRadius: 4, backgroundColor: c.period }} />
                    </View>
                    <Text style={[t.t2, { width: 34, textAlign: 'right' }]}>{s.pct}%</Text>
                  </View>
                ))}
              </View>
            </Card>
          </View>
        ) : null}

        <View style={styles.pad}>
          <List>
            <Row
              first
              icon={MoonStars}
              tone="luteal"
              title="Perimenopause"
              sub={data.prefs.perimenopause ? 'Mode on · see changes over time' : 'Track hot flashes, sleep and longer cycles'}
              onPress={data.prefs.perimenopause ? () => router.push('/perimenopause') : undefined}
              right={data.prefs.perimenopause ? undefined : (
                <Switch label="Perimenopause mode" value={false} onChange={(v) => setPrefs({ perimenopause: v })} />
              )}
            />
            <Row icon={FileText} title="Report for your doctor" sub="A PDF made on this phone" onPress={() => router.push('/report')} />
          </List>
        </View>
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  header: { paddingHorizontal: space.s5, paddingTop: 10 },
  pad: { paddingHorizontal: space.s4, paddingTop: 12 },
  stats: { flexDirection: 'row', gap: space.s3, paddingTop: 16 },
  hrow: { flexDirection: 'row', alignItems: 'center', gap: 10 },
  hbar: { flex: 1, height: 8, borderRadius: 4, overflow: 'hidden' },
});
