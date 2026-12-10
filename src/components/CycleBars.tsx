import { StyleSheet, Text, View } from 'react-native';
import type { PastCycle } from '../lib/model';
import { isUnusual } from '../lib/insights';
import { fonts, useTheme } from '../theme';

const MON = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];

/** Bars for the last six cycle lengths. Unusual lengths use the period colour. */
export function CycleBars({ cycles }: { cycles: PastCycle[] }) {
  const { c } = useTheme();
  const last = cycles.slice(-6);
  const max = Math.max(...last.map((x) => x.length), 1);
  return (
    <View accessible accessibilityLabel={`Cycle lengths: ${last.map((x) => `${x.length} days`).join(', ')}`}>
      <View style={styles.bars}>
        {last.map((x, i) => (
          <View key={i} style={styles.col}>
            <Text style={[styles.val, { color: c.inkMuted }]}>{x.length}</Text>
            <View style={[styles.bar, { height: Math.max(12, (x.length / max) * 84), backgroundColor: isUnusual(x.length) ? c.period : c.luteal }]} />
          </View>
        ))}
      </View>
      <View style={styles.labels}>
        {last.map((x, i) => (
          <Text key={i} style={[styles.lbl, { color: c.inkMuted }]}>{MON[x.start.getMonth()]}</Text>
        ))}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  bars: { flexDirection: 'row', alignItems: 'flex-end', gap: 8, height: 104 },
  col: { flex: 1, alignItems: 'stretch', justifyContent: 'flex-end' },
  val: { textAlign: 'center', fontFamily: fonts.sansHeavy, fontSize: 11, marginBottom: 3 },
  bar: { borderTopLeftRadius: 8, borderTopRightRadius: 8, borderBottomLeftRadius: 4, borderBottomRightRadius: 4 },
  labels: { flexDirection: 'row', gap: 8, paddingTop: 6 },
  lbl: { flex: 1, textAlign: 'center', fontFamily: fonts.sansSemi, fontSize: 11.5 },
});
