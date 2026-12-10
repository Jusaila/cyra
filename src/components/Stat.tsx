import { StyleSheet, Text, View } from 'react-native';
import { fonts, radius, useTheme } from '../theme';

export function Stat({ value, unit, label, bg, flat }: { value: string; unit?: string; label: string; bg?: string; flat?: boolean }) {
  const { c, shadow } = useTheme();
  return (
    <View
      accessible
      accessibilityLabel={`${label}: ${value}${unit === 'd' ? ' days' : ''}`}
      style={[styles.stat, { backgroundColor: bg ?? c.surfaceRaised }, !flat && { boxShadow: shadow.card }]}
    >
      <Text numberOfLines={1} adjustsFontSizeToFit style={[styles.num, { color: c.ink }]}>
        {value}
        {unit ? <Text style={[styles.unit, { color: c.inkMuted }]}>{unit}</Text> : null}
      </Text>
      <Text style={[styles.label, { color: c.inkMuted }]}>{label}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  stat: { flex: 1, borderRadius: radius.md, padding: 12 },
  num: { fontFamily: fonts.display, fontSize: 26, lineHeight: 30 },
  unit: { fontFamily: fonts.sansHeavy, fontSize: 13 },
  label: { fontFamily: fonts.sansBold, fontSize: 11.5, lineHeight: 15 },
});
