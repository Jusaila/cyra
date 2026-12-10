import * as LocalAuthentication from 'expo-local-authentication';
import { Alert, ScrollView, Share, StyleSheet, Text, View } from 'react-native';
import { router } from 'expo-router';
import { BellSlash, CloudCheck, DeviceMobile, Export, ScanSmiley, Trash } from 'phosphor-react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { HeroBackground } from '../components/HeroBackground';
import { ShieldArt } from '../components/Illustrations';
import { BackHeader, Button, List, Row, Switch, useText } from '../components/ui';
import { useStore } from '../lib/store';
import { space, useTheme } from '../theme';

export default function Privacy() {
  const { c } = useTheme();
  const t = useText();
  const insets = useSafeAreaInsets();
  const { data, setPrefs, deleteAll } = useStore();

  const setFaceId = async (on: boolean) => {
    if (!on) return setPrefs({ faceIdLock: false });
    const [hw, enrolled] = await Promise.all([LocalAuthentication.hasHardwareAsync(), LocalAuthentication.isEnrolledAsync()]);
    if (!hw || !enrolled) {
      Alert.alert('Face ID is not set up', 'Turn on Face ID, a fingerprint or a passcode in your phone settings first.');
      return;
    }
    const res = await LocalAuthentication.authenticateAsync({ promptMessage: 'Turn on the lock' });
    if (res.success) setPrefs({ faceIdLock: true });
  };

  const exportData = () => {
    Share.share({ title: 'Cyra data', message: JSON.stringify(data, null, 2) }).catch(() => {});
  };

  const confirmDelete = () =>
    Alert.alert('Delete all your data?', 'Every period date, log and setting will be removed from this phone. This cannot be undone.', [
      { text: 'Cancel', style: 'cancel' },
      { text: 'Delete', style: 'destructive', onPress: () => deleteAll().then(() => router.replace('/')) },
    ]);

  return (
    <View style={{ flex: 1, backgroundColor: c.surface100 }}>
      <HeroBackground />
      <ScrollView contentContainerStyle={{ paddingTop: insets.top, paddingBottom: space.s6 }}>
        <BackHeader title="Privacy" />
        <View style={styles.hero}>
          <ShieldArt size={104} />
          <Text accessibilityRole="header" style={[t.title, { fontSize: 26, lineHeight: 32, marginTop: 8, textAlign: 'center' }]}>
            Your data stays yours
          </Text>
          <Text style={[t.body, { fontSize: 14, lineHeight: 20, marginTop: 6, textAlign: 'center' }]}>
            Cyra works without an account. What you log is kept on this phone and never sent anywhere.
          </Text>
        </View>

        <View style={styles.pad}>
          <List>
            <Row first icon={DeviceMobile} title="Store on this phone only" sub="Cyra has no servers and no cloud copy"
              right={<Switch label="Store on this phone only" value disabled onChange={() => {}} />} />
            <Row icon={ScanSmiley} title="Lock with Face ID" sub="Ask every time Cyra opens"
              right={<Switch label="Lock with Face ID" value={data.prefs.faceIdLock} onChange={setFaceId} />} />
            <Row icon={BellSlash} title="Private notifications" sub="Reminders will never mention your period"
              right={<Switch label="Private notifications" value={data.prefs.privateNotifications} onChange={(v) => setPrefs({ privateNotifications: v })} />} />
            <Row icon={CloudCheck} title="Encrypted backup" sub="Coming later"
              right={<Switch label="Encrypted backup" value={false} disabled onChange={() => {}} />} />
          </List>
        </View>

        <View style={styles.pad}>
          <List>
            <Row first icon={Export} title="Export my data" sub="A copy you can keep or move" onPress={exportData} />
          </List>
        </View>

        <View style={[styles.pad, { alignItems: 'center', paddingTop: 8 }]}>
          <Button variant="ghost" icon={Trash} label="Delete all my data" onPress={confirmDelete} />
        </View>
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  hero: { alignItems: 'center', paddingHorizontal: 28, paddingTop: 14 },
  pad: { paddingHorizontal: space.s4, paddingTop: 12 },
});
