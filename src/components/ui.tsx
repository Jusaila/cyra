// Shared building blocks from the design system: buttons, chips, segmented
// options, switches, list groups, cards and the screen header.
import type { ComponentType, ReactNode } from 'react';
import { Pressable, StyleSheet, Text, View, type StyleProp, type ViewStyle } from 'react-native';
import { router } from 'expo-router';
import { CaretLeft, CaretRight, Minus, Plus, type IconProps } from 'phosphor-react-native';
import { fonts, radius, space, useTheme } from '../theme';

type Icon = ComponentType<IconProps>;

export function Button({
  label,
  onPress,
  variant = 'primary',
  icon: I,
  disabled,
  style,
}: {
  label: string;
  onPress: () => void;
  variant?: 'primary' | 'secondary' | 'ghost';
  icon?: Icon;
  disabled?: boolean;
  style?: StyleProp<ViewStyle>;
}) {
  const { c, shadow } = useTheme();
  const look =
    variant === 'primary'
      ? { bg: c.period, fg: c.onPeriod, extra: { boxShadow: disabled ? undefined : shadow.float } }
      : variant === 'secondary'
        ? { bg: c.surfaceRaised, fg: c.ink, extra: { borderWidth: 1.5, borderColor: c.lineStrong } }
        : { bg: 'transparent', fg: c.periodText, extra: {} };
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityState={{ disabled }}
      disabled={disabled}
      onPress={onPress}
      style={({ pressed }) => [
        styles.btn,
        { backgroundColor: look.bg, opacity: disabled ? 0.45 : pressed ? 0.85 : 1 },
        look.extra,
        style,
      ]}
    >
      {I ? <I size={20} color={look.fg} /> : null}
      <Text style={[styles.btnText, { color: look.fg }]}>{label}</Text>
    </Pressable>
  );
}

export function Chip({
  label,
  selected,
  onPress,
  icon: I,
  tone = 'period',
}: {
  label: string;
  selected: boolean;
  onPress: () => void;
  icon?: Icon;
  tone?: 'period' | 'luteal';
}) {
  const { c } = useTheme();
  const on = tone === 'luteal'
    ? { bg: c.lutealSoft, border: c.luteal, fg: c.lutealText }
    : { bg: c.periodSoft, border: c.period, fg: c.periodText };
  const fg = selected ? on.fg : c.ink;
  return (
    <Pressable
      accessibilityRole="checkbox"
      accessibilityState={{ checked: selected }}
      onPress={onPress}
      style={[
        styles.chip,
        { backgroundColor: selected ? on.bg : c.surfaceRaised, borderColor: selected ? on.border : c.lineStrong },
      ]}
    >
      {I ? <I size={17} color={fg} /> : null}
      <Text style={[styles.chipText, { color: fg }]}>{label}</Text>
    </Pressable>
  );
}

export function Segmented<T extends string>({
  options,
  value,
  onChange,
  label,
}: {
  options: { value: T; label: string; render?: (color: string) => ReactNode }[];
  value: T | undefined;
  onChange: (v: T) => void;
  label: string;
}) {
  const { c } = useTheme();
  return (
    <View accessibilityRole="radiogroup" accessibilityLabel={label} style={styles.seg}>
      {options.map((o) => {
        const on = o.value === value;
        const fg = on ? c.periodText : c.ink;
        return (
          <Pressable
            key={o.value}
            accessibilityRole="radio"
            accessibilityState={{ checked: on }}
            onPress={() => onChange(o.value)}
            style={[
              styles.segItem,
              { backgroundColor: on ? c.periodSoft : c.surfaceRaised, borderColor: on ? c.period : c.lineStrong, borderWidth: on ? 2 : 1.5 },
            ]}
          >
            {o.render?.(fg)}
            <Text style={[styles.segText, { color: fg }]}>{o.label}</Text>
          </Pressable>
        );
      })}
    </View>
  );
}

export function Switch({ value, onChange, label, disabled }: { value: boolean; onChange: (v: boolean) => void; label: string; disabled?: boolean }) {
  const { c } = useTheme();
  return (
    <Pressable
      accessibilityRole="switch"
      accessibilityLabel={label}
      accessibilityState={{ checked: value, disabled }}
      disabled={disabled}
      hitSlop={8}
      onPress={() => onChange(!value)}
      style={[
        styles.switch,
        value ? { backgroundColor: c.period } : { backgroundColor: c.surface200, borderWidth: 1.5, borderColor: c.lineStrong },
        disabled && { opacity: 0.55 },
      ]}
    >
      <View
        style={[
          styles.knob,
          { backgroundColor: value ? c.onPeriod : c.lineStrong, transform: [{ translateX: value ? 18 : 0 }] },
          !value && { top: 2.5, left: 2.5 },
        ]}
      />
    </Pressable>
  );
}

/** A − value + control for small whole numbers such as cycle length. */
export function Stepper({
  value,
  onChange,
  min,
  max,
  label,
  unit = 'days',
  big,
}: {
  value: number;
  onChange: (v: number) => void;
  min: number;
  max: number;
  label: string;
  unit?: string;
  big?: boolean;
}) {
  const { c } = useTheme();
  const btn = (dir: -1 | 1) => {
    const next = value + dir;
    const off = next < min || next > max;
    return (
      <Pressable
        accessibilityRole="button"
        accessibilityLabel={`${dir < 0 ? 'Fewer' : 'More'} ${unit}`}
        accessibilityState={{ disabled: off }}
        disabled={off}
        hitSlop={6}
        onPress={() => onChange(next)}
        style={({ pressed }) => [
          big ? styles.stepBtnBig : styles.stepBtn,
          { backgroundColor: c.periodSoft, opacity: off ? 0.4 : pressed ? 0.75 : 1 },
        ]}
      >
        {dir < 0 ? <Minus size={big ? 22 : 16} color={c.periodText} weight="bold" /> : <Plus size={big ? 22 : 16} color={c.periodText} weight="bold" />}
      </Pressable>
    );
  };
  return (
    <View accessible={false} accessibilityLabel={label} style={[styles.stepper, big && { gap: 22 }]}>
      {btn(-1)}
      <View style={{ alignItems: 'center', minWidth: big ? 90 : 52 }}>
        <Text style={[big ? styles.stepNumBig : styles.stepNum, { color: c.ink }]}>{value}</Text>
        {big ? <Text style={[styles.t2, { color: c.inkMuted, fontSize: 13 }]}>{unit}</Text> : null}
      </View>
      {btn(1)}
    </View>
  );
}

export type WellTone ='period' | 'luteal' | 'ovulation' | 'follicular';

export function Well({ icon: I, tone = 'period' }: { icon: Icon; tone?: WellTone }) {
  const { c } = useTheme();
  const t = {
    period: [c.surface200, c.periodText],
    luteal: [c.lutealSoft, c.lutealText],
    ovulation: [c.ovulationSoft, c.ovulationText],
    follicular: [c.follicularSoft, c.follicularText],
  }[tone];
  return (
    <View style={[styles.well, { backgroundColor: t[0] }]}>
      <I size={20} color={t[1]} weight="duotone" />
    </View>
  );
}

export function List({ children }: { children: ReactNode }) {
  const { c, shadow } = useTheme();
  return <View style={[styles.list, { backgroundColor: c.surfaceRaised, boxShadow: shadow.card }]}>{children}</View>;
}

export function Row({
  icon,
  tone,
  title,
  sub,
  right,
  onPress,
  first,
}: {
  icon: Icon;
  tone?: WellTone;
  title: string;
  sub?: string;
  right?: ReactNode;
  onPress?: () => void;
  first?: boolean;
}) {
  const { c } = useTheme();
  const body = (
    <>
      <Well icon={icon} tone={tone} />
      <View style={{ flex: 1 }}>
        <Text style={[styles.t1, { color: c.ink }]}>{title}</Text>
        {sub ? <Text style={[styles.t2, { color: c.inkMuted }]}>{sub}</Text> : null}
      </View>
      {right ?? (onPress ? <CaretRight size={18} color={c.inkMuted} /> : null)}
    </>
  );
  const style = [styles.row, !first && { borderTopWidth: 1, borderTopColor: c.line }];
  if (onPress) {
    return (
      <Pressable accessibilityRole="button" accessibilityLabel={title} onPress={onPress} style={style}>
        {body}
      </Pressable>
    );
  }
  return <View style={style}>{body}</View>;
}

export function Card({ children, style }: { children: ReactNode; style?: StyleProp<ViewStyle> }) {
  const { c, shadow } = useTheme();
  return <View style={[styles.card, { backgroundColor: c.surfaceRaised, boxShadow: shadow.card }, style]}>{children}</View>;
}

export function Section({ children, right }: { children: string; right?: ReactNode }) {
  const { c } = useTheme();
  return (
    <View style={styles.section}>
      <Text accessibilityRole="header" style={[styles.sectionText, { color: c.ink }]}>{children}</Text>
      {right}
    </View>
  );
}

export function GlassButton({ label, onPress, children, solid }: { label: string; onPress: () => void; children: ReactNode; solid?: boolean }) {
  const { c, shadow } = useTheme();
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={label}
      onPress={onPress}
      hitSlop={4}
      style={[styles.glass, { backgroundColor: solid ? c.surfaceRaised : c.glass }, solid && { boxShadow: shadow.card }]}
    >
      {children}
    </Pressable>
  );
}

/** Back button, centred title, and a spacer so the title stays centred. */
export function BackHeader({ title }: { title: string }) {
  const { c } = useTheme();
  return (
    <View style={styles.backHdr}>
      <GlassButton label="Back" onPress={() => (router.canGoBack() ? router.back() : router.replace('/'))}>
        <CaretLeft size={20} color={c.heroText} />
      </GlassButton>
      <Text style={[styles.t1, { color: c.ink, fontSize: 16 }]}>{title}</Text>
      <View style={{ width: 38 }} />
    </View>
  );
}

export function useText() {
  const { c } = useTheme();
  return {
    h1: { fontFamily: fonts.display, fontSize: 26, lineHeight: 30, color: c.ink },
    title: { fontFamily: fonts.display, fontSize: 22, lineHeight: 28, color: c.ink },
    sub: { fontFamily: fonts.sansBold, fontSize: 12, lineHeight: 16, color: c.heroText, marginTop: 3 },
    body: { fontFamily: fonts.sans, fontSize: 15, lineHeight: 22, color: c.inkMuted },
    t1: { fontFamily: fonts.sansHeavy, fontSize: 13, lineHeight: 17, color: c.ink },
    t2: { fontFamily: fonts.sansSemi, fontSize: 11.5, lineHeight: 15, color: c.inkMuted },
    eyebrow: { fontFamily: fonts.sansHeavy, fontSize: 12, lineHeight: 16 },
    privacy: { fontFamily: fonts.sansBold, fontSize: 12, lineHeight: 16, color: c.inkMuted },
  } as const;
}

const styles = StyleSheet.create({
  btn: { height: 50, paddingHorizontal: space.s5, borderRadius: radius.pill, flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: space.s2 },
  btnText: { fontFamily: fonts.sansHeavy, fontSize: 15, lineHeight: 20 },
  chip: { flexDirection: 'row', alignItems: 'center', gap: 6, height: 36, paddingHorizontal: 14, borderRadius: radius.pill, borderWidth: 1.5 },
  chipText: { fontFamily: fonts.sansBold, fontSize: 14 },
  seg: { flexDirection: 'row', gap: space.s2 },
  segItem: { flex: 1, borderRadius: radius.md, paddingVertical: space.s3, paddingHorizontal: space.s1, alignItems: 'center', gap: 6, minHeight: 44, justifyContent: 'center' },
  segText: { fontFamily: fonts.sansBold, fontSize: 13 },
  switch: { width: 46, height: 28, borderRadius: radius.pill, justifyContent: 'center' },
  knob: { position: 'absolute', top: 4, left: 4, width: 20, height: 20, borderRadius: 10 },
  well: { width: 34, height: 34, borderRadius: 17, alignItems: 'center', justifyContent: 'center' },
  list: { borderRadius: radius.md, overflow: 'hidden' },
  row: { flexDirection: 'row', alignItems: 'center', gap: 12, paddingVertical: 12, paddingHorizontal: 14, minHeight: 56 },
  t1: { fontFamily: fonts.sansHeavy, fontSize: 13, lineHeight: 17 },
  t2: { fontFamily: fonts.sansSemi, fontSize: 11.5, lineHeight: 15 },
  card: { borderRadius: radius.lg, padding: space.s4 },
  section: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 10 },
  sectionText: { fontFamily: fonts.sansHeavy, fontSize: 16, lineHeight: 22 },
  glass: { width: 38, height: 38, borderRadius: 19, alignItems: 'center', justifyContent: 'center' },
  stepper: { flexDirection: 'row', alignItems: 'center', gap: 6 },
  stepBtn: { width: 32, height: 32, borderRadius: 16, alignItems: 'center', justifyContent: 'center' },
  stepBtnBig: { width: 52, height: 52, borderRadius: 26, alignItems: 'center', justifyContent: 'center' },
  stepNum: { fontFamily: fonts.sansHeavy, fontSize: 16, textAlign: 'center' },
  stepNumBig: { fontFamily: fonts.display, fontSize: 56, lineHeight: 64 },
  backHdr: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', paddingHorizontal: space.s5, paddingTop: 10 },
});
