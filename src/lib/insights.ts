import { addDays, daysBetween } from './cycle';
import { dateKey, fromKey } from './dates';
import type { CycleModel, PastCycle, Period } from './model';
import type { DayLog } from './store';

export type Summary = {
  cycles: PastCycle[];
  periods: Period[];
  avgCycle: number | null;
  minCycle: number | null;
  maxCycle: number | null;
  avgPeriod: number | null;
};

const avg = (xs: number[]) => (xs.length ? Math.round(xs.reduce((a, b) => a + b, 0) / xs.length) : null);

/** Cycles and periods that started on or after `since` (all when omitted). */
export function summarize(model: CycleModel, since?: Date): Summary {
  const cycles = model.cycles.filter((c) => !since || daysBetween(since, c.start) >= 0);
  // Leave out a period that may still be going on.
  const finished = model.periods.slice(0, -1).length ? model.periods.slice(0, -1) : model.periods;
  const periods = finished.filter((p) => !since || daysBetween(since, p.start) >= 0);
  const lens = cycles.map((c) => c.length);
  return {
    cycles,
    periods,
    avgCycle: avg(lens),
    minCycle: lens.length ? Math.min(...lens) : null,
    maxCycle: lens.length ? Math.max(...lens) : null,
    avgPeriod: avg(periods.map((p) => p.length)),
  };
}

/** Share of logged days on which each symptom was logged, most frequent first. */
export function topSymptoms(logs: Record<string, DayLog>, since?: Date, limit = 4) {
  const entries = Object.entries(logs).filter(([k]) => !since || daysBetween(since, fromKey(k)) >= 0);
  const days = entries.length;
  const counts = new Map<string, number>();
  for (const [, l] of entries) for (const s of l.symptoms) counts.set(s, (counts.get(s) ?? 0) + 1);
  return [...counts.entries()]
    .sort((a, b) => b[1] - a[1])
    .slice(0, limit)
    .map(([name, n]) => ({ name, pct: days ? Math.round((n / days) * 100) : 0 }));
}

/** How many of the last 7 days had each symptom. */
export function weekCount(logs: Record<string, DayLog>, symptom: string, today: Date): number {
  let n = 0;
  for (let i = 0; i < 7; i++) if (logs[dateKey(addDays(today, -i))]?.symptoms.includes(symptom)) n++;
  return n;
}

/** Same as topSymptoms but for moods. */
export function topMoods(logs: Record<string, DayLog>, limit = 3) {
  const entries = Object.values(logs).filter((l) => l.moods.length);
  const counts = new Map<string, number>();
  for (const l of entries) for (const m of l.moods) counts.set(m, (counts.get(m) ?? 0) + 1);
  return [...counts.entries()]
    .sort((a, b) => b[1] - a[1])
    .slice(0, limit)
    .map(([name, n]) => ({ name, n }));
}

export type Regularity = { label: 'Regular' | 'Somewhat irregular' | 'Irregular'; spread: number };

/** How much cycle lengths vary: under 8 days between shortest and longest counts as regular. */
export function regularity(lengths: number[]): Regularity | null {
  if (lengths.length < 2) return null;
  const spread = Math.max(...lengths) - Math.min(...lengths);
  return { spread, label: spread < 8 ? 'Regular' : spread < 15 ? 'Somewhat irregular' : 'Irregular' };
}

export type PhaseKey = 'period' | 'follicular' | 'fertile' | 'luteal';

/** For each symptom, the phase it was most often logged in. */
export function symptomPhases(
  logs: Record<string, DayLog>,
  phaseOf: (d: Date) => PhaseKey | null,
  limit = 4,
): { name: string; phase: PhaseKey; n: number }[] {
  const by = new Map<string, Map<PhaseKey, number>>();
  for (const [k, l] of Object.entries(logs)) {
    const p = phaseOf(fromKey(k));
    if (!p) continue;
    for (const s of l.symptoms) {
      const m = by.get(s) ?? new Map<PhaseKey, number>();
      m.set(p, (m.get(p) ?? 0) + 1);
      by.set(s, m);
    }
  }
  return [...by.entries()]
    .map(([name, m]) => {
      const [phase, n] = [...m.entries()].sort((a, b) => b[1] - a[1])[0];
      return { name, phase, n };
    })
    .sort((a, b) => b.n - a.n)
    .slice(0, limit);
}

/** Cycles outside this range are drawn in the period colour. */
export const isUnusual = (len: number) => len < 24 || len > 35;
