import { useState } from 'react';
import { KeyboardAvoidingView, Platform, ScrollView, StyleSheet, Text, TextInput, View } from 'react-native';
import { router, useLocalSearchParams } from 'expo-router';
import {
  BatteryLow, Bed, Brain, Cloud, Drop, Fire, Heart, Lightning, LockSimple, MoonStars, PersonSimple,
  Smiley, SmileyAngry, SmileyNervous, SmileySad, Sparkle, Wind, X, type IconProps,
} from 'phosphor-react-native';
import type { ComponentType } from 'react';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { HeroBackground } from '../components/HeroBackground';
import { Button, Chip, GlassButton, Section, Segmented, useText } from '../components/ui';
import { cycleDay, PHASE_LABEL, phaseForDay } from '../lib/cycle';
import { dateKey, fromKey, longDate } from '../lib/dates';
import { emptyLog, MOODS, PERI_SYMPTOMS, SYMPTOMS, useStore, type Flow } from '../lib/store';
import { radius, space, useTheme } from '../theme';

const ICONS: Record<string, ComponentType<IconProps>> = {
  Cramps: Lightning, Tired: BatteryLow, Headache: Brain, Bloating: Wind, 'Back pain': PersonSimple,
  Acne: Sparkle, 'Tender breasts': Heart, 'Hot flashes': Fire, 'Night sweats': MoonStars,
  'Poor sleep': Bed, 'Brain fog': Cloud, Calm: Smiley, Happy: Smiley, Irritable: SmileyAngry,
  Anxious: SmileyNervous, Low: SmileySad,
};

const FLOWS: Flow[] = ['spotting', 'light', 'medium', 'heavy'];

export default function LogSheet() {
  const { c } = useTheme();
  const t = useText();
  const insets = useSafeAreaInsets();
  const params = useLocalSearchParams<{ date?: string }>();
  const key = params.date && /^\d{4}-\d{2}-\d{2}$/.test(params.date) ? params.date : dateKey(new Date());
  const date = fromKey(key);
  const { data, model, saveLog } = useStore();
  const [log, setLog] = useState(() => {
    const saved = data.logs[key];
    const base = saved ? { ...saved, symptoms: [...saved.symptoms], moods: [...saved.moods] } : emptyLog();
    // A day marked on the calendar without a flow yet starts at medium.
    if (!base.flow && model.periodDays.has(key)) base.flow = 'medium';
    return base;
  });

  const s = model.settings;
  const day = s ? cycleDay(s, date) : 0;
  const context = s && day >= 1 ? `Cycle day ${day} · ${PHASE_LABEL[phaseForDay(s, Math.min(day, s.cycleLength))]}` : 'Your log';

  const toggle = (field: 'symptoms' | 'moods', v: string) =>
    setLog((l) => ({ ...l, [field]: l[field].includes(v) ? l[field].filter((x) => x !== v) : [...l[field], v] }));

  const symptoms = data.prefs.perimenopause ? [...SYMPTOMS, ...PERI_SYMPTOMS] : SYMPTOMS;

  return (
    <KeyboardAvoidingView style={{ flex: 1, backgroundColor: c.surface100 }} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
      <HeroBackground />
      <View style={[styles.header, { paddingTop: Platform.OS === 'android' ? insets.top + 10 : 18 }]}>
        <View>
          <Text style={[t.sub, { color: c.periodText, marginTop: 0, marginBottom: 2 }]}>{context}</Text>
          <Text accessibilityRole="header" style={[t.h1, { fontSize: 24 }]}>{longDate(date)}</Text>
        </View>
        <GlassButton solid label="Close" onPress={() => router.back()}>
          <X size={20} color={c.ink} />
        </GlassButton>
      </View>

      <ScrollView contentContainerStyle={styles.body} keyboardShouldPersistTaps="handled">
        <View>
          <Section>Flow</Section>
          <Segmented<Flow>
            label="Flow"
            value={log.flow}
            onChange={(f) => setLog((l) => ({ ...l, flow: l.flow === f ? undefined : f }))}
            options={FLOWS.map((f, i) => ({
              value: f,
              label: f[0].toUpperCase() + f.slice(1),
              render: () => (
                <View style={styles.drops}>
                  {Array.from({ length: i + 1 }, (_, k) => <Drop key={k} size={13} color={c.period} weight="fill" />)}
                </View>
              ),
            }))}
          />
          {log.flow ? null : <Text style={[t.t2, { marginTop: 6 }]}>Tap a flow to mark this as a period day.</Text>}
        </View>

        <View>
          <Section>Symptoms</Section>
          <View style={styles.chips}>
            {symptoms.map((x) => (
              <Chip key={x} label={x} icon={ICONS[x]} selected={log.symptoms.includes(x)} onPress={() => toggle('symptoms', x)} />
            ))}
          </View>
        </View>

        <View>
          <Section>Mood</Section>
          <View style={styles.chips}>
            {MOODS.map((x) => (
              <Chip key={x} tone="luteal" label={x} icon={ICONS[x]} selected={log.moods.includes(x)} onPress={() => toggle('moods', x)} />
            ))}
          </View>
        </View>

        <View>
          <Section>Notes</Section>
          <TextInput
            accessibilityLabel="Notes"
            multiline
            value={log.notes}
            onChangeText={(notes) => setLog((l) => ({ ...l, notes }))}
            placeholder="Anything you want to remember"
            placeholderTextColor={c.inkMuted}
            style={[styles.note, { backgroundColor: c.surfaceRaised, borderColor: c.lineStrong, color: c.ink }]}
          />
        </View>
      </ScrollView>

      <View style={[styles.footer, { paddingBottom: Math.max(insets.bottom, 16) + 8 }]}>
        <View style={styles.privacy}>
          <LockSimple size={14} color={c.inkMuted} weight="fill" />
          <Text style={t.privacy}>Saved on this phone only</Text>
        </View>
        <Button
          label="Save"
          onPress={() => {
            saveLog(key, { ...log, notes: log.notes.trim() });
            router.back();
          }}
        />
      </View>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  header: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', paddingHorizontal: space.s5 },
  body: { paddingHorizontal: space.s5, paddingTop: 18, paddingBottom: space.s5, gap: 18 },
  drops: { flexDirection: 'row', gap: 1 },
  chips: { flexDirection: 'row', flexWrap: 'wrap', gap: space.s2 },
  note: { minHeight: 72, borderRadius: radius.md, borderWidth: 1.5, paddingHorizontal: 14, paddingTop: 12, paddingBottom: 12, fontSize: 15, lineHeight: 20, textAlignVertical: 'top' },
  footer: { paddingHorizontal: space.s5, gap: 10, paddingTop: 8 },
  privacy: { flexDirection: 'row', alignItems: 'center', gap: 6 },
});
