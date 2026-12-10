import { LinearGradient } from 'expo-linear-gradient';
import { StyleSheet } from 'react-native';
import { useTheme } from '../theme';

/**
 * The candy-pink hero: pink at the top, softer by the middle,
 * melting into the plain background (white in light mode) by about 56%.
 */
export function HeroBackground() {
  const { c } = useTheme();
  return (
    <LinearGradient
      pointerEvents="none"
      style={StyleSheet.absoluteFill}
      colors={[c.hero100, c.hero200, c.hero300, c.surface100, c.surface100]}
      locations={[0, 0.24, 0.4, 0.56, 1]}
    />
  );
}
