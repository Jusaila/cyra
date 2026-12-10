import * as LocalAuthentication from 'expo-local-authentication';
import { useCallback, useEffect, useRef, useState, type ReactNode } from 'react';
import { AppState, StyleSheet, Text, View } from 'react-native';
import { LockSimple } from 'phosphor-react-native';
import { useStore } from '../lib/store';
import { fonts, space, useTheme } from '../theme';
import { HeroBackground } from './HeroBackground';
import { Button } from './ui';

/** When "Lock with Face ID" is on, asks for Face ID (or the phone passcode) each time Cyra opens. */
export function LockGate({ children }: { children: ReactNode }) {
  const { data, ready } = useStore();
  const { c } = useTheme();
  const on = data.prefs.faceIdLock;
  const [unlocked, setUnlocked] = useState(false);
  const asking = useRef(false);

  const ask = useCallback(async () => {
    if (asking.current) return;
    asking.current = true;
    try {
      const res = await LocalAuthentication.authenticateAsync({ promptMessage: 'Unlock Cyra' });
      if (res.success) setUnlocked(true);
    } finally {
      asking.current = false;
    }
  }, []);

  useEffect(() => {
    if (ready && on && !unlocked) ask();
  }, [ready, on, unlocked, ask]);

  // Lock again when the app goes to the background.
  useEffect(() => {
    const sub = AppState.addEventListener('change', (s) => {
      if (s === 'background') setUnlocked(false);
    });
    return () => sub.remove();
  }, []);

  if (!ready) return null;
  if (!on || unlocked) return <>{children}</>;
  return (
    <View style={[styles.wrap, { backgroundColor: c.surface100 }]}>
      <HeroBackground />
      <LockSimple size={48} color={c.periodText} weight="duotone" />
      <Text style={[styles.title, { color: c.ink }]}>Cyra is locked</Text>
      <Button label="Unlock" onPress={ask} style={{ alignSelf: 'stretch' }} />
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: { flex: 1, alignItems: 'center', justifyContent: 'center', gap: space.s4, padding: space.s6 },
  title: { fontFamily: fonts.display, fontSize: 26, lineHeight: 30 },
});
