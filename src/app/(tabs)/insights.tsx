import { ScrollView, StyleSheet, Text, View } from 'react-native';
import { CalendarCheck, Drop, Egg as EggIcon, Leaf, MoonStars, Sun } from 'phosphor-react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { CycleBars } from '../../components/CycleBars';
import { HeroBackground } from '../../components/HeroBackground';
import { Stat } from '../../components/Stat';
import { Card, List, Row, Section, useText, type WellTone } from '../../components/ui';
import { addDays, cycleDay, daysBetween, ovulationDay, shortDate } from '../../lib/cycle';
import { regularity, summarize, symptomPhases, topMoods, topSymptoms, type PhaseKey } from '../../lib/insights';
import { currentCycle, dayPhase, FERTILE_DAYS_AFTER, FERTILE_DAYS_BEFORE, type DayPhase } from '../../lib/model';
import { useStore } from '../../lib/store';
import { fonts, radius, space, useTheme, type ColorTokens } from '../../theme';

const toKey = (p: DayPhase): PhaseKey | null =>
  p === 'period' || p === 'predicted' ? 'period' : p === 'ovulation' || p === 'fertile' ? 'fertile' : p === 'none' ? null : p;

const PHASE_INFO: Record<PhaseKey, { name: string; body: string; tone: WellTone }> = {
  period: {
    name: 'Period',
    body: 'Hormones are at their lowest. Rest, warmth and iron-rich food can help with cramps and tiredness.',
    tone: 'period',
  },
  follicular: {
    name: 'Pre-ovulation',
    body: 'Estrogen rises and energy often follows. A good time for harder workouts and new plans.',
    tone: 'follicular',
  },
  fertile: {
    name: 'Fertile window',
    body: 'Ovulation is close, so pregnancy is most likely now. You may notice clearer discharge and a higher sex drive.',
    tone: 'ovulation',
  },
  luteal: {
    name: 'Post-ovulation',
    body: 'Progesterone rises. Bloating, cravings and mood changes (PMS) are common in the last week.',
    tone: 'luteal',
  },
};

function tone(c: ColorTokens, p: PhaseKey) {
  return {
    period: { solid: c.period, soft: c.periodSoft, text: c.periodText },
    follicular: { solid: c.follicular, soft: c.follicularSoft, text: c.follicularText },
    fertile: { solid: c.ovulation, soft: c.ovulationSoft, text: c.ovulationText },
    luteal: { solid: c.luteal, soft: c.lutealSoft, text: c.lutealText },
  }[p];
}

export default function Insights() {
  const { c, shadow } = useTheme();
  const t = useText();
  const insets = useSafeAreaInsets();
  const { model, data } = useStore();
  const today = new Date();
  const s = model.settings;
  const sum = summarize(model);
  const top = topSymptoms(data.logs);
  const moods = topMoods(data.logs);
  const reg = regularity(sum.cycles.slice(-6).map((x) => x.length));
  const patterns = symptomPhases(data.logs, (d) => toKey(dayPhase(model, d, d)));
  const dash = '–';

  const cyc = s ? currentCycle(s, today) : null;
  const day = s ? cycleDay(s, today) : 0;
  const nowKey = toKey(dayPhase(model, today, today)) ?? 'luteal';
  const nowTone = tone(c, nowKey);
  const late = s ? day > s.cycleLength : false;

  return (
    <View style={{ flex: 1, backgroundColor: c.surface100 }}>
      <HeroBackground />
      <ScrollView contentContainerStyle={{ paddingTop: insets.top, paddingBottom: space.s6 }}>
        <View style={styles.header}>
          <Text accessibilityRole="header" style={t.h1}>Insights</Text>
          <Text style={t.sub}>From what you've logged on this phone</Text>
        </View>

        {s && cyc ? (
          <>
            <View style={styles.pad}>
              <Card style={{ boxShadow: shadow.card }}>
                <View style={styles.nowTop}>
                  <View style={{ flex: 1 }}>
                    <Text style={[t.eyebrow, { color: nowTone.text }]}>
                      {late ? 'PERIOD IS LATE' : `CYCLE DAY ${day} OF ${s.cycleLength}`}
                    </Text>
                    <Text style={[t.title, { marginTop: 2 }]}>{PHASE_INFO[nowKey].name}</Text>
                  </View>
                  <View style={[styles.nowBadge, { backgroundColor: nowTone.soft }]}>
                    <Text style={[styles.nowNum, { color: nowTone.text }]}>{day}</Text>
                  </View>
                </View>
                <PhaseBar day={Math.min(day, s.cycleLength)} length={s.cycleLength} periodLength={s.periodLength} ovu={ovulationDay(s)} />
                <Text style={[t.body, { fontSize: 14, lineHeight: 20, marginTop: space.s3 }]}>
                  {late
                    ? `Your period was expected ${shortDate(addDays(s.lastPeriodStart, s.cycleLength))}. Stress, travel and illness can delay it. If it's very late, consider a pregnancy test.`
                    : PHASE_INFO[nowKey].body}
                </Text>
              </Card>
            </View>

            <View style={styles.pad}>
              <Section>Coming up</Section>
              <View style={styles.row3}>
                <Upcoming icon={Drop} tone="period" label="Next period" date={cyc.nextPeriod} today={today} />
                <Upcoming icon={Sun} tone="ovulation" label="Fertile from" date={cyc.fertileStart} today={today} />
                <Upcoming icon={EggIcon} tone="ovulation" label="Ovulation" date={cyc.ovulation} today={today} />
              </View>
            </View>
          </>
        ) : null}

        <View style={styles.pad}>
          <Section>Your averages</Section>
          <View style={styles.row3}>
            <Stat value={s ? String(s.cycleLength) : dash} unit={s ? 'd' : undefined} label="Cycle length" />
            <Stat value={s ? String(s.periodLength) : dash} unit={s ? 'd' : undefined} label="Period length" />
            <Stat value={reg ? `±${Math.round(reg.spread / 2)}` : dash} unit={reg ? 'd' : undefined} label="Variation" />
          </View>
          <Text style={[t.t2, { marginTop: 8 }]}>
            {model.learned
              ? `Learned from your last ${Math.min(6, sum.cycles.length)} cycles.`
              : 'Based on what you told Cyra. Log two more periods and Cyra will use your own averages.'}
          </Text>
        </View>

        <View style={styles.pad}>
          <Card>
            <Section right={reg ? <Pill text={reg.label} good={reg.label === 'Regular'} /> : undefined}>Cycle length trend</Section>
            {sum.cycles.length >= 1 ? (
              <>
                <CycleBars cycles={model.cycles} />
                <Text style={[t.body, { fontSize: 13, lineHeight: 19, marginTop: 10 }]}>
                  {sum.minCycle === sum.maxCycle
                    ? `Your last cycle was ${sum.minCycle} days.`
                    : `Your cycles ranged from ${sum.minCycle} to ${sum.maxCycle} days. Most cycles last 24 to 35 days; talk to a clinician if yours often fall outside that or change suddenly.`}
                </Text>
              </>
            ) : (
              <Empty text="Log at least two periods on the calendar to see how your cycle length changes." />
            )}
          </Card>
        </View>

        <View style={styles.pad}>
          <Card>
            <Section>Period length</Section>
            {model.periods.length ? (
              <View style={{ gap: 8 }}>
                {model.periods.slice(-6).reverse().map((p) => (
                  <View key={p.start.toISOString()} style={styles.hrow}>
                    <Text style={[t.t2, { width: 54, color: c.ink }]}>{shortDate(p.start)}</Text>
                    <View style={[styles.hbar, { backgroundColor: c.surface200 }]}>
                      <View style={{ width: `${Math.min(100, (p.length / 10) * 100)}%`, height: '100%', borderRadius: 5, backgroundColor: c.period }} />
                    </View>
                    <Text style={[t.t2, { width: 48, textAlign: 'right' }]}>{p.length} {p.length === 1 ? 'day' : 'days'}</Text>
                  </View>
                ))}
              </View>
            ) : (
              <Empty text="Your periods will show up here once you log them." />
            )}
          </Card>
        </View>

        <View style={styles.pad}>
          <Card>
            <Section>Symptom patterns</Section>
            {top.length ? (
              <View style={{ gap: 10 }}>
                {top.map((sy) => {
                  const pat = patterns.find((p) => p.name === sy.name);
                  const tn = pat ? tone(c, pat.phase) : null;
                  return (
                    <View key={sy.name}>
                      <View style={styles.hrow}>
                        <Text style={[t.t1, { flex: 1 }]}>{sy.name}</Text>
                        {pat && tn ? (
                          <View style={[styles.pill, { backgroundColor: tn.soft }]}>
                            <Text style={[styles.pillText, { color: tn.text }]}>Mostly {PHASE_INFO[pat.phase].name.toLowerCase()}</Text>
                          </View>
                        ) : null}
                      </View>
                      <View style={[styles.hrow, { marginTop: 4 }]}>
                        <View style={[styles.hbar, { backgroundColor: c.surface200 }]}>
                          <View style={{ width: `${sy.pct}%`, height: '100%', borderRadius: 5, backgroundColor: tn?.solid ?? c.period }} />
                        </View>
                        <Text style={[t.t2, { width: 34, textAlign: 'right' }]}>{sy.pct}%</Text>
                      </View>
                    </View>
                  );
                })}
                <Text style={t.t2}>Share of the days you logged anything.</Text>
              </View>
            ) : (
              <Empty text="Log symptoms from the Today screen and Cyra will show which ones come up most, and in which phase." />
            )}
          </Card>
        </View>

        {moods.length ? (
          <View style={styles.pad}>
            <Card>
              <Section>Most common moods</Section>
              <View style={styles.chips}>
                {moods.map((m) => (
                  <View key={m.name} style={[styles.pill, { backgroundColor: c.lutealSoft, paddingVertical: 6, paddingHorizontal: 12 }]}>
                    <Text style={[styles.pillText, { color: c.lutealText, fontSize: 13 }]}>{m.name} · {m.n}×</Text>
                  </View>
                ))}
              </View>
            </Card>
          </View>
        ) : null}

        <View style={styles.pad}>
          <Section>Your cycle, phase by phase</Section>
          <List>
            <Row first icon={Drop} tone="period" title="Period" sub={PHASE_INFO.period.body} />
            <Row icon={Leaf} tone="follicular" title="Pre-ovulation (follicular)" sub={PHASE_INFO.follicular.body} />
            <Row icon={Sun} tone="ovulation" title="Fertile window and ovulation" sub={PHASE_INFO.fertile.body} />
            <Row icon={MoonStars} tone="luteal" title="Post-ovulation (luteal)" sub={PHASE_INFO.luteal.body} />
          </List>
        </View>

        <View style={styles.pad}>
          <List>
            <Row first icon={CalendarCheck} title="Predictions are estimates" sub="Cyra can't confirm ovulation. Don't use it as birth control." />
          </List>
        </View>
      </ScrollView>
    </View>
  );
}

/** A bar across the whole cycle with each phase coloured and a marker for today. */
function PhaseBar({ day, length, periodLength, ovu }: { day: number; length: number; periodLength: number; ovu: number }) {
  const { c } = useTheme();
  const fertileStart = Math.max(periodLength + 1, ovu - FERTILE_DAYS_BEFORE);
  const fertileEnd = Math.min(length, ovu + FERTILE_DAYS_AFTER);
  const segs = [
    { n: periodLength, color: c.period },
    { n: fertileStart - periodLength - 1, color: c.follicular },
    { n: fertileEnd - fertileStart + 1, color: c.ovulation },
    { n: length - fertileEnd, color: c.luteal },
  ].filter((s) => s.n > 0);
  return (
    <View style={{ marginTop: space.s4 }}>
      <View style={styles.phaseBar}>
        {segs.map((s, i) => (
          <View key={i} style={{ flex: s.n, backgroundColor: s.color }} />
        ))}
      </View>
      <View style={[styles.marker, { left: `${((day - 0.5) / length) * 100}%`, borderColor: c.surfaceRaised, backgroundColor: c.ink }]} />
      <View style={styles.barLabels}>
        <Text style={[styles.barLabel, { color: c.inkMuted }]}>Day 1</Text>
        <Text style={[styles.barLabel, { color: c.inkMuted }]}>Ovulation ~ day {ovu}</Text>
        <Text style={[styles.barLabel, { color: c.inkMuted }]}>Day {length}</Text>
      </View>
    </View>
  );
}

function Upcoming({ icon: I, tone: tn, label, date, today }: { icon: typeof Drop; tone: 'period' | 'ovulation'; label: string; date: Date; today: Date }) {
  const { c, shadow } = useTheme();
  const t = useText();
  const n = daysBetween(today, date);
  const soft = tn === 'period' ? c.periodSoft : c.ovulationSoft;
  const text = tn === 'period' ? c.periodText : c.ovulationText;
  const when = n === 0 ? 'Today' : n === 1 ? 'Tomorrow' : n > 1 ? `In ${n} days` : n === -1 ? 'Yesterday' : `${-n} days ago`;
  return (
    <View style={[styles.up, { backgroundColor: c.surfaceRaised, boxShadow: shadow.card }]}>
      <View style={[styles.upIcon, { backgroundColor: soft }]}>
        <I size={18} color={text} weight="duotone" />
      </View>
      <Text style={[t.t2, { marginTop: 8 }]}>{label}</Text>
      <Text style={[t.t1, { fontSize: 15, lineHeight: 20 }]}>{shortDate(date)}</Text>
      <Text style={[t.t2, { color: text, fontFamily: fonts.sansBold }]}>{when}</Text>
    </View>
  );
}

function Pill({ text, good }: { text: string; good: boolean }) {
  const { c } = useTheme();
  return (
    <View style={[styles.pill, { backgroundColor: good ? c.follicularSoft : c.periodSoft }]}>
      <Text style={[styles.pillText, { color: good ? c.follicularText : c.periodText }]}>{text}</Text>
    </View>
  );
}

function Empty({ text }: { text: string }) {
  const t = useText();
  return <Text style={[t.body, { fontSize: 14, lineHeight: 20 }]}>{text}</Text>;
}

const styles = StyleSheet.create({
  header: { paddingHorizontal: space.s5, paddingTop: 10 },
  pad: { paddingHorizontal: space.s4, paddingTop: 14 },
  row3: { flexDirection: 'row', gap: space.s3 },
  nowTop: { flexDirection: 'row', alignItems: 'center', gap: 12 },
  nowBadge: { width: 56, height: 56, borderRadius: 28, alignItems: 'center', justifyContent: 'center' },
  nowNum: { fontFamily: fonts.display, fontSize: 26, lineHeight: 30 },
  phaseBar: { flexDirection: 'row', height: 10, borderRadius: 5, overflow: 'hidden', gap: 2 },
  marker: { position: 'absolute', top: -4, width: 18, height: 18, marginLeft: -9, borderRadius: 9, borderWidth: 3 },
  barLabels: { flexDirection: 'row', justifyContent: 'space-between', marginTop: 8 },
  barLabel: { fontFamily: fonts.sansBold, fontSize: 10.5 },
  up: { flex: 1, borderRadius: radius.md, padding: 12 },
  upIcon: { width: 32, height: 32, borderRadius: 16, alignItems: 'center', justifyContent: 'center' },
  hrow: { flexDirection: 'row', alignItems: 'center', gap: 10 },
  hbar: { flex: 1, height: 10, borderRadius: 5, overflow: 'hidden' },
  pill: { borderRadius: radius.pill, paddingVertical: 3, paddingHorizontal: 9 },
  pillText: { fontFamily: fonts.sansBold, fontSize: 11 },
  chips: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
});
