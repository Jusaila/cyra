// First-run questions: when the last period started, how long periods
// usually last, and how long the whole cycle usually is.
import { useState } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { router } from 'expo-router';
import { ArrowLeft, CaretLeft, CaretRight, LockSimple } from 'phosphor-react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { HeroBackground } from '../components/HeroBackground';
import { Bud, DropArt, Egg } from '../components/Illustrations';
import { Button, Card, GlassButton, Stepper, useText } from '../components/ui';
import { daysBetween } from '../lib/cycle';
import { dateKey, fromKey, isSameDay, longDate, MONTHS_LONG, monthGrid } from '../lib/dates';
import { useStore } from '../lib/store';
import { fonts, radius, space, useTheme } from '../theme';

const DOW = ['M', 'T', 'W', 'T', 'F', 'S', 'S'];
const STEPS = 4;

export default function Onboarding() {
  const { c } = useTheme();
  const t = useText();
  const insets = useSafeAreaInsets();
  const { completeOnboarding } = useStore();
  const [step, setStep] = useState(0);
  const [lastStart, setLastStart] = useState<string | null>(null);
  const [periodLength, setPeriodLength] = useState(5);
  const [cycleLength, setCycleLength] = useState(28);

  const finish = (cycle = cycleLength) => {
    completeOnboarding({ lastStart, cycleLength: cycle, periodLength });
    router.replace('/');
  };

  return (
    <View style={{ flex: 1, backgroundColor: c.surface100 }}>
      <HeroBackground />
      <View style={[styles.top, { paddingTop: insets.top + 10 }]}>
        {step > 0 ? (
          <GlassButton label="Back" onPress={() => setStep((s) => s - 1)}>
            <ArrowLeft size={20} color={c.heroText} />
          </GlassButton>
        ) : (
          <View style={{ width: 38 }} />
        )}
        <View style={styles.dots} accessibilityLabel={`Step ${step + 1} of ${STEPS}`}>
          {Array.from({ length: STEPS }, (_, i) => (
            <View
              key={i}
              style={[styles.dot, { backgroundColor: i <= step ? c.period : c.glass }, i === step && { width: 22 }]}
            />
          ))}
        </View>
        <View style={{ width: 38 }} />
      </View>

      <ScrollView contentContainerStyle={[styles.body, { paddingBottom: insets.bottom + space.s5 }]}>
        {step === 0 ? (
          <Welcome onNext={() => setStep(1)} />
        ) : step === 1 ? (
          <>
            <Q title="When did your last period start?" sub="Pick the first day of bleeding. A close guess is fine." />
            <DatePicker value={lastStart} onChange={setLastStart} />
            <Button label="Continue" disabled={!lastStart} onPress={() => setStep(2)} style={{ marginTop: space.s5 }} />
            <Button variant="ghost" label="I don't remember" onPress={() => { setLastStart(null); setStep(2); }} />
          </>
        ) : step === 2 ? (
          <>
            <Q title="How long does your period usually last?" sub="Count the days you bleed. Most periods last 3 to 7 days." />
            <Card style={styles.stepCard}>
              <DropArt size={64} />
              <Stepper big label="Period length" value={periodLength} onChange={setPeriodLength} min={2} max={10} />
            </Card>
            <Button label="Continue" onPress={() => setStep(3)} style={{ marginTop: space.s5 }} />
          </>
        ) : (
          <>
            <Q
              title="How long is your cycle?"
              sub="From the first day of one period to the day before the next. Most cycles are 24 to 35 days."
            />
            <Card style={styles.stepCard}>
              <Egg size={64} />
              <Stepper big label="Cycle length" value={cycleLength} onChange={setCycleLength} min={18} max={45} />
            </Card>
            <Button label="Start using Cyra" onPress={() => finish()} style={{ marginTop: space.s5 }} />
            <Button variant="ghost" label="Not sure, use 28 days" onPress={() => finish(28)} />
            <Text style={[t.t2, { textAlign: 'center', marginTop: 4 }]}>
              Cyra learns your real cycle as you log periods. You can change these any time in Settings.
            </Text>
          </>
        )}
      </ScrollView>
    </View>
  );
}

function Welcome({ onNext }: { onNext: () => void }) {
  const { c } = useTheme();
  const t = useText();
  return (
    <View style={{ alignItems: 'center', paddingTop: space.s6 }}>
      <View style={[styles.hero, { backgroundColor: c.glass }]}>
        <Bud size={96} />
      </View>
      <Text accessibilityRole="header" style={[t.title, { fontSize: 32, lineHeight: 38, textAlign: 'center', marginTop: space.s5 }]}>
        Welcome to Cyra
      </Text>
      <Text style={[t.body, { textAlign: 'center', marginTop: space.s2, paddingHorizontal: space.s4 }]}>
        Answer three quick questions and Cyra will predict your next period, fertile window and ovulation.
      </Text>
      <View style={[styles.privacy, { backgroundColor: c.surfaceRaised }]}>
        <LockSimple size={18} color={c.periodText} weight="duotone" />
        <Text style={[t.privacy, { flex: 1 }]}>No account. Everything stays on this phone.</Text>
      </View>
      <Button label="Get started" onPress={onNext} style={{ alignSelf: 'stretch', marginTop: space.s6 }} />
    </View>
  );
}

function Q({ title, sub }: { title: string; sub: string }) {
  const t = useText();
  return (
    <View style={{ paddingTop: space.s5, paddingBottom: space.s5 }}>
      <Text accessibilityRole="header" style={[t.title, { fontSize: 28, lineHeight: 34 }]}>{title}</Text>
      <Text style={[t.body, { marginTop: space.s2 }]}>{sub}</Text>
    </View>
  );
}

function DatePicker({ value, onChange }: { value: string | null; onChange: (k: string) => void }) {
  const { c } = useTheme();
  const t = useText();
  const today = new Date();
  const [month, setMonth] = useState({ y: today.getFullYear(), m: today.getMonth() });
  const days = monthGrid(month.y, month.m);
  const isCurrent = month.y === today.getFullYear() && month.m === today.getMonth();
  const shift = (n: number) =>
    setMonth(({ y, m }) => {
      const d = new Date(y, m + n, 1);
      return { y: d.getFullYear(), m: d.getMonth() };
    });

  return (
    <Card>
      <View style={styles.monthRow}>
        <GlassButton solid label="Previous month" onPress={() => shift(-1)}>
          <CaretLeft size={18} color={c.ink} />
        </GlassButton>
        <Text style={[t.t1, { fontSize: 16 }]}>{MONTHS_LONG[month.m]} {month.y}</Text>
        {isCurrent ? (
          <View style={{ width: 38 }} />
        ) : (
          <GlassButton solid label="Next month" onPress={() => shift(1)}>
            <CaretRight size={18} color={c.ink} />
          </GlassButton>
        )}
      </View>
      <View style={{ flexDirection: 'row', marginTop: space.s3 }}>
        {DOW.map((d, i) => (
          <Text key={i} style={[styles.dow, { color: c.inkMuted }]}>{d}</Text>
        ))}
      </View>
      <View style={styles.grid}>
        {days.map((d) => {
          const key = dateKey(d);
          const inMonth = d.getMonth() === month.m;
          const future = daysBetween(today, d) > 0;
          const selected = value === key;
          const isToday = isSameDay(d, today);
          return (
            <View key={key} style={styles.cell}>
              <Pressable
                accessibilityRole="button"
                accessibilityLabel={`${longDate(d)}${selected ? ', selected' : ''}`}
                accessibilityState={{ selected, disabled: future }}
                disabled={future || !inMonth}
                onPress={() => onChange(key)}
                style={[
                  styles.day,
                  selected && { backgroundColor: c.period },
                  isToday && !selected && { borderWidth: 1.5, borderColor: c.ink },
                ]}
              >
                <Text
                  style={[
                    styles.dayText,
                    { color: selected ? c.onPeriod : c.ink },
                    (future || !inMonth) && { opacity: 0.3 },
                  ]}
                >
                  {d.getDate()}
                </Text>
              </Pressable>
            </View>
          );
        })}
      </View>
      {value ? (
        <Text style={[t.t2, { textAlign: 'center', marginTop: space.s2, color: c.periodText }]}>
          Started {longDate(fromKey(value))}
        </Text>
      ) : null}
    </Card>
  );
}

const styles = StyleSheet.create({
  top: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', paddingHorizontal: space.s5 },
  dots: { flexDirection: 'row', gap: 6 },
  dot: { width: 8, height: 8, borderRadius: 4 },
  body: { paddingHorizontal: space.s5, flexGrow: 1 },
  hero: { width: 160, height: 160, borderRadius: 80, alignItems: 'center', justifyContent: 'center' },
  privacy: { flexDirection: 'row', alignItems: 'center', gap: 10, marginTop: space.s5, paddingVertical: 12, paddingHorizontal: 16, borderRadius: radius.pill },
  stepCard: { alignItems: 'center', gap: space.s4, paddingVertical: space.s6 },
  monthRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  dow: { flex: 1, textAlign: 'center', fontFamily: fonts.sansBold, fontSize: 11, marginBottom: 4 },
  grid: { flexDirection: 'row', flexWrap: 'wrap' },
  cell: { width: `${100 / 7}%`, alignItems: 'center', paddingVertical: 2 },
  day: { width: 38, height: 38, borderRadius: 19, alignItems: 'center', justifyContent: 'center' },
  dayText: { fontFamily: fonts.sansBold, fontSize: 14 },
});
