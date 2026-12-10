import { useEffect, useState } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { router, useLocalSearchParams } from 'expo-router';
import { CaretLeft, CaretRight, Check, PencilSimple } from 'phosphor-react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { HeroBackground } from '../../components/HeroBackground';
import { DropArt } from '../../components/Illustrations';
import { Button, Card, GlassButton, useText } from '../../components/ui';
import { addDays, daysBetween, shortDate } from '../../lib/cycle';
import { dateKey, isSameDay, MONTHS_LONG, monthGrid } from '../../lib/dates';
import { dayKind, nextPeriodStart } from '../../lib/model';
import { useStore } from '../../lib/store';
import { fonts, radius, space, useTheme } from '../../theme';

const DOW = ['M', 'T', 'W', 'T', 'F', 'S', 'S'];

export default function CalendarScreen() {
  const { c, shadow } = useTheme();
  const t = useText();
  const insets = useSafeAreaInsets();
  const params = useLocalSearchParams<{ edit?: string }>();
  const { model, data, togglePeriodDay } = useStore();
  const today = new Date();
  const [month, setMonth] = useState({ y: today.getFullYear(), m: today.getMonth() });
  const [editing, setEditing] = useState(params.edit === '1');

  useEffect(() => {
    if (params.edit === '1') setEditing(true);
  }, [params.edit]);

  const shift = (n: number) =>
    setMonth(({ y, m }) => {
      const d = new Date(y, m + n, 1);
      return { y: d.getFullYear(), m: d.getMonth() };
    });

  const days = monthGrid(month.y, month.m);
  const s = model.settings;
  const next = s ? nextPeriodStart(s, today) : null;
  const usedCycles = Math.min(model.cycles.length, 6);

  return (
    <View style={[styles.screen, { backgroundColor: c.surface100 }]}>
      <HeroBackground />
      <ScrollView contentContainerStyle={{ paddingTop: insets.top, paddingBottom: space.s6 }}>
        <View style={styles.header}>
          <GlassButton label="Previous month" onPress={() => shift(-1)}>
            <CaretLeft size={20} color={c.heroText} />
          </GlassButton>
          <Text accessibilityRole="header" style={[t.h1, { fontSize: 24 }]}>
            {MONTHS_LONG[month.m]} {month.y}
          </Text>
          <GlassButton label="Next month" onPress={() => shift(1)}>
            <CaretRight size={20} color={c.heroText} />
          </GlassButton>
        </View>

        <View style={styles.pad}>
          <Card style={{ paddingHorizontal: 8 }}>
            {editing ? (
              <Text style={[t.t2, { color: c.periodText, textAlign: 'center', marginBottom: 8 }]}>
                Tap the days you had your period
              </Text>
            ) : null}
            <View style={styles.week}>
              {DOW.map((d, i) => (
                <Text key={i} style={[styles.dow, { color: c.inkMuted }]}>{d}</Text>
              ))}
            </View>
            <View style={styles.grid}>
              {days.map((d) => {
                const inMonth = d.getMonth() === month.m;
                const kind = dayKind(model, d, today);
                const isToday = isSameDay(d, today);
                const future = daysBetween(today, d) > 0;
                const logged = !!data.logs[dateKey(d)];
                let bg = 'transparent';
                let fg = inMonth ? c.ink : c.inkMuted;
                let border = {};
                if (kind === 'period') { bg = c.period; fg = c.onPeriod; }
                else if (kind === 'ovulation') { bg = c.ovulation; fg = c.onOvulation; }
                else if (kind === 'predicted') { fg = c.periodText; border = { borderWidth: 1.5, borderStyle: 'dashed', borderColor: c.period }; }
                const label = `${d.toDateString()}${isToday ? ', today' : ''}${kind !== 'none' ? `, ${kind === 'predicted' ? 'predicted period' : kind}` : ''}${logged ? ', has a log' : ''}`;
                return (
                  <View key={dateKey(d)} style={styles.cell}>
                    <Pressable
                      accessibilityRole="button"
                      accessibilityLabel={label}
                      disabled={future}
                      onPress={() => (editing ? togglePeriodDay(dateKey(d)) : router.push(`/log?date=${dateKey(d)}`))}
                      style={[styles.ring, isToday && { borderColor: c.ink }]}
                    >
                      <View style={[styles.day, { backgroundColor: bg }, border, !inMonth && kind === 'none' && { opacity: 0.6 }]}>
                        <Text style={[styles.dayText, { color: fg }, !inMonth && { fontFamily: fonts.sans }]}>{d.getDate()}</Text>
                        {logged && kind !== 'period' ? <View style={[styles.dot, { backgroundColor: fg }]} /> : null}
                      </View>
                    </Pressable>
                  </View>
                );
              })}
            </View>
            <View style={styles.legend}>
              <Key label="Period"><View style={[styles.k, { backgroundColor: c.period }]} /></Key>
              <Key label="Predicted"><View style={[styles.k, { borderWidth: 1.5, borderStyle: 'dashed', borderColor: c.period }]} /></Key>
              <Key label="Ovulation"><View style={[styles.k, { backgroundColor: c.ovulation }]} /></Key>
            </View>
          </Card>
        </View>

        {next && s ? (
          <View style={styles.pad}>
            <Card style={[styles.next, { backgroundColor: c.periodSoft, boxShadow: shadow.card }]}>
              <View style={{ flex: 1 }}>
                <Text style={[t.eyebrow, { color: c.periodText }]}>Next period</Text>
                <Text style={[t.title, { fontSize: 20 }]}>
                  Likely {shortDate(next)} – {addDays(next, s.periodLength - 1).getDate()}
                </Text>
                <Text style={[t.t2, { marginTop: 2 }]}>
                  {usedCycles >= 2 ? `Based on your last ${usedCycles} cycles` : 'Based on a 28-day cycle until you log more periods'}
                </Text>
              </View>
              <DropArt size={56} />
            </Card>
          </View>
        ) : null}

        <View style={styles.pad}>
          <Button
            variant={editing ? 'primary' : 'secondary'}
            icon={editing ? Check : PencilSimple}
            label={editing ? 'Done' : 'Edit period dates'}
            onPress={() => {
              setEditing((e) => !e);
              if (editing) router.setParams({ edit: undefined });
            }}
          />
        </View>
      </ScrollView>
    </View>
  );
}

function Key({ label, children }: { label: string; children: React.ReactNode }) {
  const { c } = useTheme();
  return (
    <View style={styles.key}>
      {children}
      <Text style={[styles.keyText, { color: c.inkMuted }]}>{label}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1 },
  header: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', paddingHorizontal: space.s5, paddingTop: 10 },
  pad: { paddingHorizontal: space.s4, paddingTop: 12 },
  week: { flexDirection: 'row' },
  dow: { flex: 1, textAlign: 'center', fontFamily: fonts.sansBold, fontSize: 11, lineHeight: 14, marginBottom: 6 },
  grid: { flexDirection: 'row', flexWrap: 'wrap' },
  cell: { width: `${100 / 7}%`, alignItems: 'center', paddingVertical: 2 },
  ring: { width: 42, height: 42, borderRadius: 21, borderWidth: 2, borderColor: 'transparent', alignItems: 'center', justifyContent: 'center' },
  day: { width: 34, height: 34, borderRadius: 17, alignItems: 'center', justifyContent: 'center' },
  dayText: { fontFamily: fonts.sansBold, fontSize: 14 },
  dot: { position: 'absolute', bottom: 4, width: 4, height: 4, borderRadius: 2 },
  legend: { flexDirection: 'row', justifyContent: 'center', gap: 14, marginTop: 10 },
  key: { flexDirection: 'row', alignItems: 'center', gap: 5 },
  k: { width: 10, height: 10, borderRadius: 5 },
  keyText: { fontFamily: fonts.sansBold, fontSize: 11 },
  next: { flexDirection: 'row', alignItems: 'center', gap: 12, borderRadius: radius.lg },
});
