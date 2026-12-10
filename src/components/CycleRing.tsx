import { useEffect, useRef, useState } from 'react';
import { AccessibilityInfo, Animated, Pressable, StyleSheet, Text, View } from 'react-native';
import { Drop, Moon, Sun, Leaf } from 'phosphor-react-native';
import Svg, { Circle, Defs, G, RadialGradient, Stop } from 'react-native-svg';
import {
  PHASE_LABEL,
  countdown,
  cycleDay,
  ovulationDay,
  phaseForDay,
  type CycleSettings,
} from '../lib/cycle';
import { fonts, useTheme } from '../theme';

const SIZE = 276;
const R = 124;
const STROKE = 14;
const C = 2 * Math.PI * R;
const CENTER = SIZE / 2;
const ORB_INSET = 36;
const ORB = SIZE - ORB_INSET * 2;

/** Point on the ring for a cycle position (0..L), starting at 12 o'clock, clockwise. */
function pointAt(pos: number, L: number) {
  const a = (pos / L) * 2 * Math.PI - Math.PI / 2;
  return { x: CENTER + R * Math.cos(a), y: CENTER + R * Math.sin(a) };
}

export function CycleRing({ settings, today }: { settings: CycleSettings; today: Date }) {
  const { c, shadow } = useTheme();
  const L = settings.cycleLength;
  const ovu = ovulationDay(settings);
  const day = cycleDay(settings, today);
  const phase = phaseForDay(settings, Math.min(day, L));
  const next = countdown(settings, today);

  const arcs = [
    { color: c.period, from: 0, to: settings.periodLength },
    { color: c.follicular, from: settings.periodLength, to: ovu },
    { color: c.luteal, from: ovu, to: L },
  ];
  const ovuPt = pointAt(ovu - 0.5, L);
  const todayPt = pointAt(Math.min(day, L) - 0.5, L);

  // Alternate the centre circle every 3.2s; swap instantly with Reduce Motion.
  const [view, setView] = useState(0);
  const fade = useRef(new Animated.Value(1)).current;
  const [reduceMotion, setReduceMotion] = useState(false);
  useEffect(() => {
    AccessibilityInfo.isReduceMotionEnabled().then(setReduceMotion).catch(() => {});
    const sub = AccessibilityInfo.addEventListener('reduceMotionChanged', setReduceMotion);
    return () => sub.remove();
  }, []);
  useEffect(() => {
    const id = setInterval(() => {
      if (reduceMotion) {
        setView((v) => 1 - v);
        return;
      }
      Animated.timing(fade, { toValue: 0, duration: 300, useNativeDriver: true }).start(() => {
        setView((v) => 1 - v);
        Animated.timing(fade, { toValue: 1, duration: 300, useNativeDriver: true }).start();
      });
    }, 3200);
    return () => clearInterval(id);
  }, [fade, reduceMotion]);

  const PhaseIcon = phase === 'period' ? Drop : phase === 'follicular' ? Leaf : Moon;
  const late = day > L;
  const first = {
    kicker: 'Cycle day',
    num: String(day),
    tag: late ? 'Period expected' : PHASE_LABEL[phase],
    Icon: PhaseIcon,
  };
  const second = { ...next, Icon: next.kicker.startsWith('Ovulation') ? Sun : Drop };
  const shown = view === 0 ? first : second;

  return (
    <View style={styles.wrap}>
      <Svg width={SIZE} height={SIZE} style={StyleSheet.absoluteFill} accessibilityElementsHidden importantForAccessibility="no-hide-descendants">
        <Circle cx={CENTER} cy={CENTER} r={R} stroke={c.glass} strokeWidth={STROKE} fill="none" />
        <G rotation={-90} origin={`${CENTER}, ${CENTER}`}>
          {arcs.map((a, i) => {
            const gap = 0.3;
            const len = ((a.to - a.from - gap * 2) / L) * C;
            const start = ((a.from + gap) / L) * C;
            return (
              <Circle
                key={i}
                cx={CENTER}
                cy={CENTER}
                r={R}
                fill="none"
                stroke={a.color}
                strokeWidth={STROKE}
                strokeLinecap="round"
                strokeDasharray={`${Math.max(len, 0)} ${C}`}
                strokeDashoffset={-start}
              />
            );
          })}
        </G>
        <Circle cx={ovuPt.x} cy={ovuPt.y} r={10} fill={c.ovulation} stroke={c.surfaceRaised} strokeWidth={3} />
        <Circle cx={todayPt.x} cy={todayPt.y} r={11} fill={c.surfaceRaised} stroke={c.ink} strokeWidth={3} />
      </Svg>

      <Pressable
        accessibilityRole="button"
        accessibilityLabel={`Cycle day ${day}, ${first.tag}. ${next.kicker} ${next.num} ${next.tag}. Open today's details.`}
        style={[styles.orb, { boxShadow: `0px 0px 0px 8px ${c.glass}, ${shadow.orb}` }]}
      >
        <Svg width={ORB} height={ORB} style={StyleSheet.absoluteFill}>
          <Defs>
            <RadialGradient id="orb" cx="0.32" cy="0.26" r="0.8">
              <Stop offset="0" stopColor={c.orb100} />
              <Stop offset="0.4" stopColor={c.orb200} />
              <Stop offset="0.72" stopColor={c.orb300} />
              <Stop offset="1" stopColor={c.orb400} />
            </RadialGradient>
          </Defs>
          <Circle cx={ORB / 2} cy={ORB / 2} r={ORB / 2} fill="url(#orb)" />
        </Svg>
        <Animated.View style={[styles.state, { opacity: fade }]}>
          <Text style={[styles.kicker, { color: c.onOrb }]}>{shown.kicker}</Text>
          <Text style={[styles.num, { color: c.onOrb }]}>{shown.num}</Text>
          <View style={styles.tag}>
            <shown.Icon size={15} color={c.onOrb} weight="fill" />
            <Text style={[styles.tagText, { color: c.onOrb }]}>{shown.tag}</Text>
          </View>
        </Animated.View>
        <View style={styles.dots}>
          {[0, 1].map((i) => (
            <View key={i} style={[styles.dot, { backgroundColor: view === i ? '#fff' : 'rgba(255,255,255,0.5)' }]} />
          ))}
        </View>
      </Pressable>
    </View>
  );
}

export function Legend() {
  const { c } = useTheme();
  const items = [
    { label: 'Period', color: c.period },
    { label: 'Follicular', color: c.follicular },
    { label: 'Ovulation', color: c.ovulation },
    { label: 'Luteal', color: c.luteal },
  ];
  return (
    <View style={styles.legend}>
      {items.map((i) => (
        <View key={i.label} style={styles.legendItem}>
          <View style={[styles.legendDot, { backgroundColor: i.color }]} />
          <Text style={[styles.legendText, { color: c.inkMuted }]}>{i.label}</Text>
        </View>
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: { width: SIZE, height: SIZE, alignSelf: 'center' },
  orb: { position: 'absolute', top: ORB_INSET, left: ORB_INSET, width: ORB, height: ORB, borderRadius: ORB / 2, overflow: 'visible' },
  state: { position: "absolute", top: 0, left: 0, right: 0, bottom: 0, alignItems: 'center', justifyContent: 'center' },
  kicker: { fontFamily: fonts.sansHeavy, fontSize: 15 },
  num: { fontFamily: fonts.display, fontSize: 84, lineHeight: 84, letterSpacing: -1.6, marginTop: 2, marginBottom: 2 },
  tag: { flexDirection: 'row', alignItems: 'center', gap: 5, backgroundColor: 'rgba(140,20,70,0.28)', paddingVertical: 4, paddingHorizontal: 12, borderRadius: 999 },
  tagText: { fontFamily: fonts.sansHeavy, fontSize: 14 },
  dots: { position: 'absolute', bottom: 22, left: 0, right: 0, flexDirection: 'row', justifyContent: 'center', gap: 5 },
  dot: { width: 6, height: 6, borderRadius: 3 },
  legend: { flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'center', columnGap: 14, rowGap: 4 },
  legendItem: { flexDirection: 'row', alignItems: 'center', gap: 5 },
  legendDot: { width: 9, height: 9, borderRadius: 5 },
  legendText: { fontFamily: fonts.sansBold, fontSize: 11 },
});
