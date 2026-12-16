// Everything the person logs, kept on this phone only (AsyncStorage).
// Nothing is sent anywhere.
import AsyncStorage from '@react-native-async-storage/async-storage';
import { createContext, useCallback, useContext, useEffect, useMemo, useState, type ReactNode } from 'react';
import { addDays, daysBetween } from './cycle';
import { dateKey, fromKey } from './dates';
import { buildModel, type CycleModel } from './model';

export type Flow = 'spotting' | 'light' | 'medium' | 'heavy';

export type DayLog = {
  flow?: Flow;
  symptoms: string[];
  moods: string[];
  notes: string;
};

export type ThemePref = 'system' | 'light' | 'dark';

export type Prefs = {
  faceIdLock: boolean;
  privateNotifications: boolean;
  /** Set once the welcome questions are answered. */
  onboarded: boolean;
  /** What the person told us; used until enough periods are logged to learn their own. */
  cycleLength: number;
  periodLength: number;
  theme: ThemePref;
  periodReminder: boolean;
  ovulationReminder: boolean;
};

export type Data = {
  version: 1;
  periodDays: string[];
  logs: Record<string, DayLog>;
  prefs: Prefs;
};

const KEY = 'cyra:data:v1';

export const defaultPrefs: Prefs = {
  faceIdLock: false,
  privateNotifications: true,
  onboarded: false,
  cycleLength: 28,
  periodLength: 5,
  theme: 'system',
  periodReminder: true,
  ovulationReminder: false,
};

const empty: Data = { version: 1, periodDays: [], logs: {}, prefs: defaultPrefs };

export const emptyLog = (): DayLog => ({ symptoms: [], moods: [], notes: '' });

type Store = {
  ready: boolean;
  data: Data;
  model: CycleModel;
  saveLog: (key: string, log: DayLog) => void;
  togglePeriodDay: (key: string) => void;
  setPrefs: (p: Partial<Prefs>) => void;
  /** Saves the welcome answers. `lastStart` is a date key, or null if they don't remember. */
  completeOnboarding: (a: { lastStart: string | null; cycleLength: number; periodLength: number }) => void;
  deleteAll: () => Promise<void>;
};

const Ctx = createContext<Store | null>(null);

export function StoreProvider({ children }: { children: ReactNode }) {
  const [data, setData] = useState<Data>(empty);
  const [ready, setReady] = useState(false);

  useEffect(() => {
    AsyncStorage.getItem(KEY)
      .then((raw) => {
        if (!raw) return;
        const saved = JSON.parse(raw) as Partial<Data>;
        const periodDays = saved.periodDays ?? [];
        setData({
          version: 1,
          periodDays,
          logs: saved.logs ?? {},
          // People who logged periods before onboarding existed skip it.
          prefs: { ...defaultPrefs, onboarded: periodDays.length > 0, ...saved.prefs },
        });
      })
      .catch(() => {})
      .finally(() => setReady(true));
  }, []);

  const update = useCallback((fn: (d: Data) => Data) => {
    setData((prev) => {
      const next = fn(prev);
      AsyncStorage.setItem(KEY, JSON.stringify(next)).catch(() => {});
      return next;
    });
  }, []);

  const store = useMemo<Store>(
    () => ({
      ready,
      data,
      model: buildModel(data.periodDays, { cycleLength: data.prefs.cycleLength, periodLength: data.prefs.periodLength }),
      saveLog: (key, log) =>
        update((d) => {
          const logs = { ...d.logs };
          const isEmpty = !log.flow && !log.symptoms.length && !log.moods.length && !log.notes.trim();
          if (isEmpty) delete logs[key];
          else logs[key] = log;
          const days = new Set(d.periodDays);
          if (log.flow) days.add(key);
          else if (d.logs[key]?.flow) days.delete(key);
          return { ...d, logs, periodDays: [...days].sort() };
        }),
      togglePeriodDay: (key) =>
        update((d) => {
          const days = new Set(d.periodDays);
          const logs = { ...d.logs };
          if (days.has(key)) {
            days.delete(key);
            if (logs[key]?.flow) logs[key] = { ...logs[key], flow: undefined };
          } else {
            days.add(key);
          }
          return { ...d, logs, periodDays: [...days].sort() };
        }),
      setPrefs: (p) => update((d) => ({ ...d, prefs: { ...d.prefs, ...p } })),
      completeOnboarding: ({ lastStart, cycleLength, periodLength }) =>
        update((d) => {
          const days = new Set(d.periodDays);
          if (lastStart) {
            const start = fromKey(lastStart);
            const today = new Date();
            for (let i = 0; i < periodLength; i++) {
              const day = addDays(start, i);
              if (daysBetween(today, day) > 0) break;
              days.add(dateKey(day));
            }
          }
          return {
            ...d,
            periodDays: [...days].sort(),
            prefs: { ...d.prefs, onboarded: true, cycleLength, periodLength },
          };
        }),
      deleteAll: async () => {
        await AsyncStorage.removeItem(KEY);
        setData(empty);
      },
    }),
    [data, ready, update],
  );

  return <Ctx.Provider value={store}>{children}</Ctx.Provider>;
}

export function useStore(): Store {
  const s = useContext(Ctx);
  if (!s) throw new Error('useStore must be inside StoreProvider');
  return s;
}

export const SYMPTOMS = ['Cramps', 'Tired', 'Headache', 'Bloating', 'Back pain', 'Acne', 'Tender breasts', 'Poor sleep'];
export const MOODS = ['Calm', 'Happy', 'Irritable', 'Anxious', 'Low'];
