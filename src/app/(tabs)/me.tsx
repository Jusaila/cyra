import { ScrollView, StyleSheet, Text, View } from 'react-native';
import { router } from 'expo-router';
import { CalendarBlank, FileText, MoonStars, ShieldCheck } from 'phosphor-react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { HeroBackground } from '../../components/HeroBackground';
import { List, Row, Switch, useText } from '../../components/ui';
import { useStore } from '../../lib/store';
import { space, useTheme } from '../../theme';

export default function Me() {
  const { c } = useTheme();
  const t = useText();
  const insets = useSafeAreaInsets();
  const { model, data, setPrefs } = useStore();
  const s = model.settings;

  return (
    <View style={{ flex: 1, backgroundColor: c.surface100 }}>
      <HeroBackground />
      <ScrollView contentContainerStyle={{ paddingTop: insets.top, paddingBottom: space.s6 }}>
        <View style={styles.header}>
          <Text accessibilityRole="header" style={t.h1}>Me</Text>
          <Text style={t.sub}>No account needed. Everything stays on this phone.</Text>
        </View>

        <View style={styles.pad}>
          <List>
            <Row
              first
              icon={CalendarBlank}
              title="My cycle"
              sub={s ? `About ${s.cycleLength} days, period about ${s.periodLength} days` : 'Add your period dates to start'}
              onPress={() => router.navigate('/calendar?edit=1')}
            />
            <Row
              icon={MoonStars}
              tone="luteal"
              title="Perimenopause mode"
              sub="Track hot flashes, night sweats, sleep and brain fog"
              right={<Switch label="Perimenopause mode" value={data.prefs.perimenopause} onChange={(v) => setPrefs({ perimenopause: v })} />}
            />
          </List>
        </View>

        <View style={styles.pad}>
          <List>
            <Row first icon={ShieldCheck} title="Privacy" sub="Face ID lock, export and delete" onPress={() => router.push('/privacy')} />
            <Row icon={FileText} title="Report for your doctor" sub="A PDF made on this phone" onPress={() => router.push('/report')} />
          </List>
        </View>

        <Text style={[t.t2, styles.note]}>
          Cyra's predictions are estimates. Don't use them as birth control.
        </Text>
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  header: { paddingHorizontal: space.s5, paddingTop: 10 },
  pad: { paddingHorizontal: space.s4, paddingTop: 14 },
  note: { textAlign: 'center', paddingHorizontal: space.s6, paddingTop: space.s5 },
});
