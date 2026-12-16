import { Redirect } from 'expo-router';
import { Tabs } from 'expo-router/tabs';
import { TabBar } from '../../components/TabBar';
import { useStore } from '../../lib/store';
import { useTheme } from '../../theme';

export default function TabsLayout() {
  const { c } = useTheme();
  const { data } = useStore();
  // New people answer a few questions first.
  if (!data.prefs.onboarded) return <Redirect href="/onboarding" />;
  return (
    <Tabs
      tabBar={(props) => <TabBar {...props} />}
      screenOptions={{ headerShown: false, sceneStyle: { backgroundColor: c.surface100 } }}
    >
      <Tabs.Screen name="index" />
      <Tabs.Screen name="calendar" />
      <Tabs.Screen name="insights" />
      <Tabs.Screen name="me" />
    </Tabs>
  );
}
