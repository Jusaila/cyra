import { useEffect, useState } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { router, useLocalSearchParams } from 'expo-router';
import { CaretLeft, CaretRight, Check, PencilSimple } from 'phosphor-react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { HeroBackground } from '../../components/HeroBackground';
import { Button, Card, GlassButton, Section, useText } from '../../components/ui';
import { addDays, cycleDay, daysBetween, shortDate } from '../../lib/cycle';
import { dateKey, isSameDay, MONTHS_LONG, monthGrid } from '../../lib/dates';
import { calendarMark, currentCycle, dayPhase, PERIOD_DAYS_AFTER_START, type CalendarMark, type DayPhase } from '../../lib/model';
import { useStore } from '../../lib/store';
import { fonts, radius, space, useTheme, type ColorTokens } from '../../theme';

const DOW = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];

/** How each calendar mark is drawn: the day's circle colour and its number colour. */
function look(c: ColorTokens, m: CalendarMark): { fill: string; fg: string } {
  switch (m) {
    case 'periodStart':
      return { fill: c.red, fg: '#ffffff' };
    case 'period':
      return { fill: c.redSoft, fg: c.redText };
    case 'ovulation':
      return { fill: c.ovulation, fg: c.onOvulation };
    case 'fertile':
      return { fill: c.ovulationSoft, fg: c.ovulationText };
    default:
      return { fill: 'transparent', fg: c.ink };
  }
}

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
  const isCurrent = month.y === today.getFullYear() && month.m === today.getMonth();

  const days = monthGrid(month.y, month.m);
  const marks = days.map((d) => (d.getMonth() === month.m ? calendarMark(model, d, today) : 'none'));
  const s = model.settings;
  const cyc = s ? currentCycle(s, today) : null;
  const todayPhase = dayPhase(model, today, today);
  const todayMark = calendarMark(model, today, today);

  return (
    <View style={[styles.screen, { backgroundColor: c.surface100 }]}>
      <HeroBackground />
      <ScrollView contentContainerStyle={{ paddingTop: insets.top, paddingBottom: space.s6 }}>
        <View style={styles.header}>
          <View>
            <Text accessibilityRole="header" style={t.h1}>Calendar</Text>
            <Text style={t.sub}>
              {s ? `Cycle day ${cycleDay(s, today)} · ${todayPhase === 'none' ? 'Period may be late' : PHASE_NAME[todayPhase]}` : 'Add your period to see predictions'}
            </Text>
          </View>
          {!isCurrent ? (
            <Pressable
              accessibilityRole="button"
              onPress={() => setMonth({ y: today.getFullYear(), m: today.getMonth() })}
              style={[styles.todayBtn, { backgroundColor: c.glass }]}
            >
              <Text style={[t.t1, { color: c.heroText }]}>Today</Text>
            </Pressable>
          ) : null}
        </View>

        <View style={styles.pad}>
          <Card style={{ paddingHorizontal: 10, paddingTop: 14 }}>
            <View style={styles.monthRow}>
              <GlassButton solid label="Previous month" onPress={() => shift(-1)}>
                <CaretLeft size={18} color={c.ink} />
              </GlassButton>
              <Text style={[t.title, { fontSize: 20 }]}>
                {MONTHS_LONG[month.m]} <Text style={{ color: c.inkMuted }}>{month.y}</Text>
              </Text>
              <GlassButton solid label="Next month" onPress={() => shift(1)}>
                <CaretRight size={18} color={c.ink} />
              </GlassButton>
            </View>

            {editing ? (
              <View style={[styles.editBanner, { backgroundColor: c.periodSoft }]}>
                <PencilSimple size={16} color={c.periodText} />
                <Text style={[t.t2, { color: c.periodText, flex: 1 }]}>Tap the days you had your period, then press Done.</Text>
              </View>
            ) : null}

            <View style={styles.week}>
              {DOW.map((d, i) => (
                <Text key={i} style={[styles.dow, { color: c.inkMuted }]}>{d}</Text>
              ))}
            </View>
            <View style={styles.grid}>
              {days.map((d, i) => {
                const inMonth = d.getMonth() === month.m;
                const mark = marks[i];
                const L = look(c, mark);
                const isToday = isSameDay(d, today);
                const future = daysBetween(today, d) > 0;
                const logged = !!data.logs[dateKey(d)];
                const label = `${d.toDateString()}${isToday ? ', today' : ''}${mark !== 'none' ? `, ${MARK_NAME[mark]}` : ''}${logged ? ', has a log' : ''}`;
                return (
                  <View key={dateKey(d)} style={styles.cell}>
                    <Pressable
                      accessibilityRole="button"
                      accessibilityLabel={label}
                      disabled={future || !inMonth}
                      onPress={() => (editing ? togglePeriodDay(dateKey(d)) : router.push(`/log?date=${dateKey(d)}`))}
                      style={({ pressed }) => [
                        styles.day,
                        { backgroundColor: L.fill, opacity: pressed ? 0.7 : 1 },
                        isToday && { borderWidth: 2, borderColor: c.ink, borderStyle: 'solid' },
                      ]}
                    >
                      <Text
                        style={[
                          styles.dayText,
                          { color: inMonth ? L.fg : c.inkMuted },
                          !inMonth && { opacity: 0.35, fontFamily: fonts.sans },
                          isToday && { fontFamily: fonts.sansHeavy },
                        ]}
                      >
                        {d.getDate()}
                      </Text>
                      {logged && inMonth ? (
                        <View style={[styles.logDot, { backgroundColor: mark === 'none' ? c.inkMuted : L.fg }]} />
                      ) : null}
                    </Pressable>
                  </View>
                );
              })}
            </View>
          </Card>
        </View>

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

        {cyc && s ? (
          <View style={styles.pad}>
            <Card>
              <Section right={<Text style={t.t2}>{s.cycleLength}-day cycle</Text>}>This cycle</Section>
              <Timeline
                items={[
                  { mark: 'periodStart', title: 'Period', when: range(cyc.start, addDays(cyc.start, PERIOD_DAYS_AFTER_START)) },
                  { mark: 'fertile', title: 'Fertile window', when: range(cyc.fertileStart, cyc.fertileEnd) },
                  { mark: 'ovulation', title: 'Ovulation', when: shortDate(cyc.ovulation) },
                  { mark: 'periodStart', title: 'Next period', when: `${shortDate(cyc.nextPeriod)} · ${countdown(today, cyc.nextPeriod)}` },
                ]}
                current={todayMark}
              />
            </Card>
          </View>
        ) : null}

        <View style={styles.pad}>
          <Card style={{ boxShadow: shadow.card }}>
            <Section>What the colours mean</Section>
            <View style={styles.legend}>
              {LEGEND.map((k) => (
                <LegendItem key={k.mark} mark={k.mark} title={k.title} sub={k.sub} />
              ))}
              <View style={styles.legendRow}>
                <View style={[styles.swatch, { borderWidth: 2, borderColor: c.ink }]} />
                <View style={{ flex: 1 }}>
                  <Text style={t.t1}>Today</Text>
                </View>
              </View>
            </View>
            <Text style={[t.t2, { marginTop: space.s3 }]}>
              Predictions are estimates based on your cycle. Don't use them as birth control.
            </Text>
          </Card>
        </View>
      </ScrollView>
    </View>
  );
}

const PHASE_NAME: Record<DayPhase, string> = {
  period: 'Period',
  predicted: 'Predicted period',
  follicular: 'Pre-ovulation',
  fertile: 'Fertile window',
  ovulation: 'Ovulation day',
  luteal: 'Post-ovulation',
  none: '',
};

const MARK_NAME: Record<CalendarMark, string> = {
  periodStart: 'Period starts',
  period: 'Period',
  fertile: 'Fertile window',
  ovulation: 'Ovulation day',
  none: '',
};

const LEGEND: { mark: CalendarMark; title: string; sub: string }[] = [
  { mark: 'periodStart', title: 'Period starts', sub: 'First day of your period' },
  { mark: 'period', title: 'Period', sub: 'The rest of your period' },
  { mark: 'ovulation', title: 'Ovulation', sub: 'Egg is likely released' },
  { mark: 'fertile', title: 'Fertile window', sub: '4 days before and 3 days after ovulation' },
];

function LegendItem({ mark, title, sub }: { mark: CalendarMark; title: string; sub: string }) {
  const { c } = useTheme();
  const t = useText();
  const L = look(c, mark);
  return (
    <View style={styles.legendRow}>
      <View style={[styles.swatch, { backgroundColor: L.fill }]} />
      <View style={{ flex: 1 }}>
        <Text style={t.t1}>{title}</Text>
        <Text style={t.t2}>{sub}</Text>
      </View>
    </View>
  );
}

function Timeline({ items, current }: { items: { mark: CalendarMark; title: string; when: string }[]; current: CalendarMark }) {
  const { c } = useTheme();
  const t = useText();
  const group = (m: CalendarMark) => (m === 'period' ? 'periodStart' : m);
  return (
    <View>
      {items.map((it, i) => {
        const L = look(c, it.mark);
        const now = i < items.length - 1 && group(current) === it.mark;
        return (
          <View key={it.title} style={styles.tlRow}>
            <View style={{ alignItems: 'center', width: 22 }}>
              <View style={[styles.tlDot, { backgroundColor: L.fill }]} />
              {i < items.length - 1 ? <View style={[styles.tlLine, { backgroundColor: c.line }]} /> : null}
            </View>
            <View style={styles.tlBody}>
              <View style={{ flex: 1 }}>
                <Text style={t.t1}>{it.title}</Text>
                <Text style={t.t2}>{it.when}</Text>
              </View>
              {now ? <Text style={[t.eyebrow, { color: c.ink, fontSize: 11 }]}>NOW</Text> : null}
            </View>
          </View>
        );
      })}
    </View>
  );
}
const range = (a: Date, b: Date) => (daysBetween(a, b) <= 0 ? shortDate(a) : `${shortDate(a)} – ${a.getMonth() === b.getMonth() ? b.getDate() : shortDate(b)}`);

function countdown(today: Date, d: Date) {
  const n = daysBetween(today, d);
  if (n === 0) return 'today';
  if (n === 1) return 'tomorrow';
  if (n < 0) return `${-n} ${n === -1 ? 'day' : 'days'} late`;
  return `in ${n} days`;
}

const styles = StyleSheet.create({
  screen: { flex: 1 },
  header: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', paddingHorizontal: space.s5, paddingTop: 10 },
  todayBtn: { paddingHorizontal: 14, height: 34, borderRadius: radius.pill, justifyContent: 'center' },
  pad: { paddingHorizontal: space.s4, paddingTop: 12 },
  monthRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', paddingHorizontal: 4 },
  editBanner: { flexDirection: 'row', alignItems: 'center', gap: 8, marginTop: 12, paddingVertical: 8, paddingHorizontal: 12, borderRadius: radius.sm },
  week: { flexDirection: 'row', marginTop: 14 },
  dow: { flex: 1, textAlign: 'center', fontFamily: fonts.sansBold, fontSize: 11, lineHeight: 14, marginBottom: 6 },
  grid: { flexDirection: 'row', flexWrap: 'wrap' },
  cell: { width: `${100 / 7}%`, height: 46, alignItems: 'center', justifyContent: 'center' },
  day: { width: 36, height: 36, borderRadius: 18, alignItems: 'center', justifyContent: 'center' },
  dayText: { fontFamily: fonts.sansBold, fontSize: 14 },
  logDot: { position: 'absolute', bottom: 3, width: 4, height: 4, borderRadius: 2 },
  legend: { gap: 10 },
  legendRow: { flexDirection: 'row', alignItems: 'center', gap: 12 },
  swatch: { width: 22, height: 22, borderRadius: 11 },
  tlRow: { flexDirection: 'row', gap: 10 },
  tlDot: { width: 14, height: 14, borderRadius: 7, marginTop: 13 },
  tlLine: { width: 2, flex: 1, marginTop: 2 },
  tlBody: { flex: 1, flexDirection: 'row', alignItems: 'center', paddingVertical: 8, paddingHorizontal: 10, borderRadius: radius.sm, marginBottom: 2 },
});
