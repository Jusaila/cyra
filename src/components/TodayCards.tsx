import { StyleSheet, Text, View } from 'react-native';
import { CaretRight, Heartbeat, Smiley } from 'phosphor-react-native';
import { shortDate, upcomingEvents, type CycleSettings, type UpcomingEvent } from '../lib/cycle';
import { fonts, radius, space, useTheme } from '../theme';
import { Bud, DropArt, Egg, MoonArt } from './Illustrations';

export function SectionTitle({ children }: { children: string }) {
  const { c } = useTheme();
  return (
    <View style={styles.section}>
      <Text accessibilityRole="header" style={[styles.sectionText, { color: c.ink }]}>{children}</Text>
      <CaretRight size={18} color={c.ink} />
    </View>
  );
}

export function ComingUp({ settings, today }: { settings: CycleSettings; today: Date }) {
  const { c } = useTheme();
  const tone = (k: UpcomingEvent['kind']) =>
    k === 'period'
      ? { bg: c.periodSoft, fg: c.periodText, Art: DropArt }
      : k === 'ovulation'
        ? { bg: c.ovulationSoft, fg: c.ovulationText, Art: Egg }
        : k === 'follicular'
          ? { bg: c.follicularSoft, fg: c.follicularText, Art: Bud }
          : { bg: c.lutealSoft, fg: c.lutealText, Art: MoonArt };

  return (
    <View style={styles.tiles}>
      {upcomingEvents(settings, today).map((e) => {
        const t = tone(e.kind);
        return (
          <View
            key={e.kind + e.date.toISOString()}
            accessible
            accessibilityLabel={`${e.label}, likely ${shortDate(e.date)}`}
            style={[styles.tile, { backgroundColor: t.bg }]}
          >
            <Text style={[styles.tileDate, { color: t.fg }]}>{shortDate(e.date)}</Text>
            <Text style={[styles.tileLabel, { color: t.fg }]}>{e.label}</Text>
            <View style={styles.tileArt}>
              <t.Art size={52} />
            </View>
          </View>
        );
      })}
    </View>
  );
}

export function LogTiles({ symptoms, mood }: { symptoms?: string; mood?: string }) {
  const { c, shadow } = useTheme();
  const tiles = [
    { title: 'Symptoms', sub: symptoms || 'Add symptoms', Icon: Heartbeat },
    { title: 'Mood', sub: mood || 'Add how you feel', Icon: Smiley },
  ];
  return (
    <View style={styles.logs}>
      {tiles.map((t) => (
        <View key={t.title} style={[styles.logTile, { backgroundColor: c.surfaceRaised, boxShadow: shadow.card }]}>
          <View style={[styles.well, { backgroundColor: c.surface200 }]}>
            <t.Icon size={20} color={c.periodText} weight="duotone" />
          </View>
          <View style={{ flexShrink: 1 }}>
            <Text style={[styles.t1, { color: c.ink }]}>{t.title}</Text>
            <Text numberOfLines={1} style={[styles.t2, { color: c.inkMuted }]}>{t.sub}</Text>
          </View>
        </View>
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  section: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', paddingHorizontal: space.s5, paddingTop: 14, paddingBottom: 8 },
  sectionText: { fontFamily: fonts.sansHeavy, fontSize: 16, lineHeight: 22 },
  tiles: { flexDirection: 'row', gap: space.s3, paddingHorizontal: space.s4 },
  tile: { flex: 1, height: 108, borderRadius: radius.lg, paddingVertical: 11, paddingHorizontal: 12, overflow: 'hidden' },
  tileDate: { fontFamily: fonts.display, fontSize: 19, lineHeight: 22 },
  tileLabel: { fontFamily: fonts.sansBold, fontSize: 12, lineHeight: 15, marginTop: 4 },
  tileArt: { position: 'absolute', right: 4, bottom: 4 },
  logs: { flexDirection: 'row', gap: space.s3, paddingHorizontal: space.s4, paddingTop: space.s3 },
  logTile: { flex: 1, borderRadius: radius.md, paddingVertical: 9, paddingHorizontal: 11, flexDirection: 'row', alignItems: 'center', gap: 9 },
  well: { width: 34, height: 34, borderRadius: 17, alignItems: 'center', justifyContent: 'center' },
  t1: { fontFamily: fonts.sansHeavy, fontSize: 13, lineHeight: 17 },
  t2: { fontFamily: fonts.sansSemi, fontSize: 11.5, lineHeight: 15 },
});
