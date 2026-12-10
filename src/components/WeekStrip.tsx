import { StyleSheet, Text, View } from 'react-native';
import { addDays, daysBetween } from '../lib/cycle';
import { dayKind, type CycleModel } from '../lib/model';
import { fonts, useTheme } from '../theme';

const LETTERS = ['Su', 'Mo', 'Tu', 'We', 'Th', 'Fr', 'Sa'];

export function WeekStrip({ model, today }: { model: CycleModel; today: Date }) {
  const { c } = useTheme();
  const sunday = addDays(today, -today.getDay());
  const days = Array.from({ length: 7 }, (_, i) => addDays(sunday, i));

  return (
    <View style={styles.row}>
      {days.map((d) => {
        const state = dayKind(model, d, today);
        const isToday = daysBetween(today, d) === 0;
        let bg = c.glassSoft;
        let fg = c.ink;
        let sub = c.inkMuted;
        let border: object = {};
        if (state === 'period') {
          bg = c.period;
          fg = sub = c.onPeriod;
        } else if (state === 'ovulation') {
          bg = c.ovulation;
          fg = sub = c.onOvulation;
        } else if (state === 'predicted') {
          fg = sub = c.periodText;
          border = { borderWidth: 1.5, borderStyle: 'dashed', borderColor: c.period };
        }
        const pill = (
          <View style={[styles.pill, { backgroundColor: bg }, border]}>
            <Text style={[styles.letter, { color: sub }]}>{LETTERS[d.getDay()]}</Text>
            <Text style={[styles.num, { color: fg }]}>{d.getDate()}</Text>
          </View>
        );
        return (
          <View
            key={d.toISOString()}
            accessible
            accessibilityLabel={`${d.toDateString()}${isToday ? ', today' : ''}${state === 'none' ? '' : `, ${state}`}`}
            style={[styles.slot, isToday && { borderColor: c.ink, borderWidth: 2 }]}
          >
            {pill}
          </View>
        );
      })}
    </View>
  );
}

const styles = StyleSheet.create({
  row: { flexDirection: 'row', justifyContent: 'space-between' },
  slot: { width: 50, height: 64, borderRadius: 25, alignItems: 'center', justifyContent: 'center', borderColor: 'transparent', borderWidth: 2, marginHorizontal: -4 },
  pill: { width: 42, height: 56, borderRadius: 21, alignItems: 'center', justifyContent: 'center', gap: 2 },
  letter: { fontFamily: fonts.sansBold, fontSize: 11 },
  num: { fontFamily: fonts.sansHeavy, fontSize: 15 },
});
