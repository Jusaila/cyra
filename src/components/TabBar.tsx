import { Pressable, StyleSheet, Text, View } from 'react-native';
import { router } from 'expo-router';
import type { BottomTabBarProps } from 'expo-router/tabs';
import { CalendarBlank, ChartLineUp, FlowerLotus, Plus, UserCircle, type IconProps } from 'phosphor-react-native';
import type { ComponentType } from 'react';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { fonts, useTheme } from '../theme';

const TABS: Record<string, { label: string; Icon: ComponentType<IconProps> }> = {
  index: { label: 'Today', Icon: FlowerLotus },
  calendar: { label: 'Calendar', Icon: CalendarBlank },
  insights: { label: 'Insights', Icon: ChartLineUp },
  me: { label: 'Me', Icon: UserCircle },
};

/** Today, Calendar, + (log), Insights, Me. The + button is the only way to log from Today. */
export function TabBar({ state, emitter, navigateToTab }: BottomTabBarProps) {
  const { c, shadow } = useTheme();
  const insets = useSafeAreaInsets();

  const tab = (route: (typeof state.routes)[number], index: number) => {
    const meta = TABS[route.name];
    if (!meta) return null;
    const focused = state.index === index;
    const color = focused ? c.periodText : c.inkMuted;
    return (
      <Pressable
        key={route.key}
        accessibilityRole="tab"
        accessibilityState={{ selected: focused }}
        accessibilityLabel={meta.label}
        onPress={() => {
          const e = emitter.emit({ type: 'tabPress', target: route.key, canPreventDefault: true });
          if (!focused && !e.defaultPrevented) navigateToTab(route.key);
        }}
        style={styles.tab}
      >
        <meta.Icon size={24} color={color} weight={focused ? 'fill' : 'regular'} />
        <Text style={[styles.label, { color }]}>{meta.label}</Text>
      </Pressable>
    );
  };

  const routes = state.routes;
  return (
    <View style={[styles.bar, { backgroundColor: c.surfaceRaised, borderTopColor: c.line, paddingBottom: Math.max(insets.bottom, 8) }]}>
      {routes.slice(0, 2).map((r, i) => tab(r, i))}
      <Pressable
        accessibilityRole="button"
        accessibilityLabel="Log today"
        onPress={() => router.push('/log')}
        style={[styles.fab, { backgroundColor: c.period, borderColor: c.surfaceRaised, boxShadow: shadow.float }]}
      >
        <Plus size={28} color={c.onPeriod} />
      </Pressable>
      {routes.slice(2).map((r, i) => tab(r, i + 2))}
    </View>
  );
}

const styles = StyleSheet.create({
  bar: { flexDirection: 'row', justifyContent: 'space-around', alignItems: 'flex-start', paddingTop: 10, borderTopWidth: 1 },
  tab: { alignItems: 'center', gap: 2, minWidth: 56, minHeight: 44 },
  label: { fontFamily: fonts.sansBold, fontSize: 11, lineHeight: 14 },
  fab: { width: 66, height: 66, borderRadius: 33, borderWidth: 5, alignItems: 'center', justifyContent: 'center', marginTop: -35 },
});
