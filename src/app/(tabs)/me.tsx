import Constants from 'expo-constants';
import { Alert, Platform, ScrollView, StyleSheet, Text, View } from 'react-native';
import { router } from 'expo-router';
import {
  ArrowCounterClockwise, Bell, CalendarBlank, Drop, Egg, Info, Moon, ShieldCheck, Sparkle,
} from 'phosphor-react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { HeroBackground } from '../../components/HeroBackground';
import { Bud } from '../../components/Illustrations';
import { Card, List, Row, Segmented, Stepper, Switch, useText } from '../../components/ui';
import { shortDate } from '../../lib/cycle';
import { useStore, type ThemePref } from '../../lib/store';
import { fonts, space, useTheme } from '../../theme';

const THEMES: { value: ThemePref; label: string }[] = [
  { value: 'system', label: 'System' },
  { value: 'light', label: 'Light' },
  { value: 'dark', label: 'Dark' },
];

export default function Settings() {
  const { c } = useTheme();
  const t = useText();
  const insets = useSafeAreaInsets();
  const { model, data, setPrefs } = useStore();
  const s = model.settings;
  const p = data.prefs;
  const version = Constants.expoConfig?.version ?? '1.0.0';

  const redoSetup = () => {
    const go = () => {
      setPrefs({ onboarded: false });
      router.replace('/onboarding');
    };
    if (Platform.OS === 'web') return go();
    Alert.alert('Answer the welcome questions again?', 'Your logged periods and symptoms are kept.', [
      { text: 'Cancel', style: 'cancel' },
      { text: 'Start', onPress: go },
    ]);
  };

  return (
    <View style={{ flex: 1, backgroundColor: c.surface100 }}>
      <HeroBackground />
      <ScrollView contentContainerStyle={{ paddingTop: insets.top, paddingBottom: space.s6 }}>
        <View style={styles.header}>
          <Text accessibilityRole="header" style={t.h1}>Settings</Text>
          <Text style={t.sub}>No account needed. Everything stays on this phone.</Text>
        </View>

        <View style={styles.pad}>
          <Card style={styles.profile}>
            <Bud size={52} />
            <View style={{ flex: 1 }}>
              <Text style={t.t1}>Your cycle</Text>
              <Text style={t.t2}>
                {s
                  ? `${s.cycleLength}-day cycle · ${s.periodLength}-day period · last started ${shortDate(s.lastPeriodStart)}`
                  : 'Add your last period to get predictions'}
              </Text>
            </View>
          </Card>
        </View>

        <Group title="Cycle">
          <List>
            <Row
              first
              icon={Egg}
              tone="ovulation"
              title="Cycle length"
              sub={model.learned ? `Cyra uses your logged average (${s?.cycleLength} days)` : 'Days from one period to the next'}
              right={<Stepper label="Cycle length" value={p.cycleLength} onChange={(v) => setPrefs({ cycleLength: v })} min={18} max={45} />}
            />
            <Row
              icon={Drop}
              title="Period length"
              sub="Days you usually bleed"
              right={<Stepper label="Period length" value={p.periodLength} onChange={(v) => setPrefs({ periodLength: v })} min={2} max={10} />}
            />
            <Row
              icon={CalendarBlank}
              tone="follicular"
              title="Edit period dates"
              sub="Add or remove days on the calendar"
              onPress={() => router.navigate('/calendar?edit=1')}
            />
          </List>
        </Group>

        <Group title="Appearance">
          <Card style={{ gap: 12 }}>
            <View style={styles.inline}>
              <View style={[styles.icon, { backgroundColor: c.lutealSoft }]}>
                <Moon size={20} color={c.lutealText} weight="duotone" />
              </View>
              <View style={{ flex: 1 }}>
                <Text style={t.t1}>Theme</Text>
                <Text style={t.t2}>System follows your phone's setting</Text>
              </View>
            </View>
            <Segmented label="Theme" options={THEMES} value={p.theme} onChange={(v) => setPrefs({ theme: v })} />
          </Card>
        </Group>

        <Group title="Reminders">
          <List>
            <Row
              first
              icon={Bell}
              title="Period is coming"
              sub="Two days before your next period"
              right={<Switch label="Period reminder" value={p.periodReminder} onChange={(v) => setPrefs({ periodReminder: v })} />}
            />
            <Row
              icon={Sparkle}
              tone="ovulation"
              title="Fertile window"
              sub="When your fertile window starts"
              right={<Switch label="Fertile window reminder" value={p.ovulationReminder} onChange={(v) => setPrefs({ ovulationReminder: v })} />}
            />
          </List>
          <Text style={[t.t2, styles.note]}>Notifications arrive in a coming update. Your choices are saved now.</Text>
        </Group>

        <Group title="Privacy and data">
          <List>
            <Row first icon={ShieldCheck} title="Privacy and security" sub="Face ID lock, export and delete" onPress={() => router.push('/privacy')} />
            <Row icon={ArrowCounterClockwise} tone="luteal" title="Redo welcome questions" sub="Your logs are kept" onPress={redoSetup} />
          </List>
        </Group>

        <Group title="About">
          <List>
            <Row first icon={Info} title="Cyra" sub={`Version ${version}`} />
          </List>
          <Text style={[t.t2, styles.note]}>
            Cyra's predictions are estimates. Don't use them as birth control, and talk to a clinician about anything that worries you.
          </Text>
        </Group>
      </ScrollView>
    </View>
  );
}

function Group({ title, children }: { title: string; children: React.ReactNode }) {
  const { c } = useTheme();
  return (
    <View style={styles.pad}>
      <Text accessibilityRole="header" style={[styles.groupTitle, { color: c.inkMuted }]}>{title.toUpperCase()}</Text>
      {children}
    </View>
  );
}

const styles = StyleSheet.create({
  header: { paddingHorizontal: space.s5, paddingTop: 10 },
  pad: { paddingHorizontal: space.s4, paddingTop: 16 },
  profile: { flexDirection: 'row', alignItems: 'center', gap: 14 },
  groupTitle: { fontFamily: fonts.sansHeavy, fontSize: 11.5, letterSpacing: 0.8, marginBottom: 8, marginLeft: 6 },
  inline: { flexDirection: 'row', alignItems: 'center', gap: 12 },
  icon: { width: 34, height: 34, borderRadius: 17, alignItems: 'center', justifyContent: 'center' },
  note: { paddingHorizontal: 6, paddingTop: 8 },
});
