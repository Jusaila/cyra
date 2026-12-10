import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { router } from 'expo-router';
import { CalendarBlank, GearSix } from 'phosphor-react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { CycleRing, Legend } from '../../components/CycleRing';
import { HeroBackground } from '../../components/HeroBackground';
import { DropArt } from '../../components/Illustrations';
import { ComingUp, SectionTitle } from '../../components/TodayCards';
import { Button, Card, GlassButton, Well, useText } from '../../components/ui';
import { WeekStrip } from '../../components/WeekStrip';
import { dateKey, MONTHS_LONG } from '../../lib/dates';
import { useStore } from '../../lib/store';
import { space, useTheme } from '../../theme';
import { Heartbeat, Smiley } from 'phosphor-react-native';

export default function Today() {
  const { c, shadow } = useTheme();
  const t = useText();
  const insets = useSafeAreaInsets();
  const { model, data } = useStore();
  const today = new Date();
  const todayLog = data.logs[dateKey(today)];

  const tiles = [
    { title: 'Symptoms', sub: todayLog?.symptoms.length ? todayLog.symptoms.join(', ') : 'Add symptoms', Icon: Heartbeat, tone: 'period' as const },
    { title: 'Mood', sub: todayLog?.moods.length ? todayLog.moods.join(', ') : 'Add how you feel', Icon: Smiley, tone: 'luteal' as const },
  ];

  return (
    <View style={[styles.screen, { backgroundColor: c.surface100 }]}>
      <HeroBackground />
      <ScrollView contentContainerStyle={{ paddingTop: insets.top, paddingBottom: space.s6 }}>
        <View style={styles.header}>
          <View>
            <Text accessibilityRole="header" style={t.h1}>Cyra</Text>
            <Text style={t.sub}>{MONTHS_LONG[today.getMonth()]} {today.getFullYear()}</Text>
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
          <WeekStrip model={model} today={today} />
        </View>

        {model.settings ? (
          <>
            <View style={{ paddingTop: 12 }}>
              <CycleRing settings={model.settings} today={today} />
            </View>
            <View style={{ paddingTop: 8 }}>
              <Legend />
            </View>
            <SectionTitle>Coming up</SectionTitle>
            <ComingUp settings={model.settings} today={today} />
          </>
        ) : (
          <View style={styles.pad}>
            <Card style={[styles.welcome, { backgroundColor: c.periodSoft }]}>
              <View style={{ flex: 1, gap: 4 }}>
                <Text style={t.title}>When did your last period start?</Text>
                <Text style={[t.body, { fontSize: 14, lineHeight: 20 }]}>
                  Mark it on the calendar and Cyra will estimate your next period and ovulation.
                </Text>
              </View>
              <DropArt size={64} />
            </Card>
            <Button label="Add period dates" onPress={() => router.navigate('/calendar?edit=1')} style={{ marginTop: space.s3 }} />
          </View>
        )}

        <View style={styles.logs}>
          {tiles.map((tile) => (
            <Pressable
              key={tile.title}
              accessibilityRole="button"
              accessibilityLabel={`${tile.title}: ${tile.sub}`}
              onPress={() => router.push('/log')}
              style={[styles.logTile, { backgroundColor: c.surfaceRaised, boxShadow: shadow.card }]}
            >
              <Well icon={tile.Icon} tone={tile.tone} />
              <View style={{ flexShrink: 1 }}>
                <Text style={t.t1}>{tile.title}</Text>
                <Text numberOfLines={1} style={t.t2}>{tile.sub}</Text>
              </View>
            </Pressable>
          ))}
        </View>
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1 },
  header: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', paddingHorizontal: space.s5, paddingTop: 10 },
  actions: { flexDirection: 'row', gap: space.s2 },
  week: { paddingHorizontal: 18, paddingTop: 12 },
  pad: { paddingHorizontal: space.s4, paddingTop: space.s5 },
  welcome: { flexDirection: 'row', alignItems: 'center', gap: 12 },
  logs: { flexDirection: 'row', gap: space.s3, paddingHorizontal: space.s4, paddingTop: space.s3 },
  logTile: { flex: 1, borderRadius: 18, paddingVertical: 9, paddingHorizontal: 11, flexDirection: 'row', alignItems: 'center', gap: 9 },
});
