// The opening screen: the Cyra icon and name, shown briefly over the app as it starts.
import { useEffect, useState } from 'react';
import { Animated, Image, Platform, StyleSheet, Text } from 'react-native';
import { fonts, useTheme } from '../theme';

const HOLD_MS = 1100;
const FADE_MS = 350;

export function BrandSplash() {
  const { c, scheme } = useTheme();
  const [opacity] = useState(() => new Animated.Value(1));
  const [done, setDone] = useState(false);

  useEffect(() => {
    const timer = setTimeout(() => {
      Animated.timing(opacity, { toValue: 0, duration: FADE_MS, useNativeDriver: Platform.OS !== 'web' }).start(() =>
        setDone(true),
      );
    }, HOLD_MS);
    return () => clearTimeout(timer);
  }, [opacity]);

  if (done) return null;

  return (
    <Animated.View
      accessibilityLabel="Cyra"
      pointerEvents="none"
      style={[styles.wrap, { opacity, backgroundColor: scheme === 'dark' ? c.surface100 : '#FFF4F7' }]}
    >
      <Image source={require('../../assets/logo.png')} style={styles.logo} />
      <Text style={[styles.name, { color: c.ink }]}>Cyra</Text>
      <Text style={[styles.tag, { color: c.inkMuted }]}>Your cycle, privately</Text>
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  wrap: { ...StyleSheet.absoluteFill, alignItems: 'center', justifyContent: 'center', zIndex: 10 },
  logo: { width: 112, height: 112, marginBottom: 20 },
  name: { fontFamily: fonts.display, fontSize: 40, lineHeight: 48 },
  tag: { fontFamily: fonts.sansSemi, fontSize: 15, lineHeight: 20, marginTop: 4 },
});
