// Everything the person logs, kept on this phone only (AsyncStorage).
// Nothing is sent anywhere.
import AsyncStorage from '@react-native-async-storage/async-storage';
import { createContext, useCallback, useContext, useEffect, useMemo, useState, type ReactNode } from 'react';
import { buildModel, type CycleModel } from './model';

export type Flow = 'spotting' | 'light' | 'medium' | 'heavy';

export type DayLog = {
  flow?: Flow;
  symptoms: string[];
  moods: string[];
  notes: string;
};

export type Prefs = {
  faceIdLock: boolean;
  privateNotifications: boolean;
  perimenopause: boolean;
  reportMoods: boolean;
  reportNotes: boolean;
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
  perimenopause: false,
  reportMoods: true,
  reportNotes: false,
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
        setData({
          version: 1,
          periodDays: saved.periodDays ?? [],
          logs: saved.logs ?? {},
          prefs: { ...defaultPrefs, ...saved.prefs },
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
      model: buildModel(data.periodDays),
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

export const SYMPTOMS = ['Cramps', 'Tired', 'Headache', 'Bloating', 'Back pain', 'Acne', 'Tender breasts'];
export const PERI_SYMPTOMS = ['Hot flashes', 'Night sweats', 'Poor sleep', 'Brain fog'];
export const MOODS = ['Calm', 'Happy', 'Irritable', 'Anxious', 'Low'];
