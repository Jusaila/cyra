// Turns what the person logged into a cycle model: their own average
// cycle and period lengths, past cycles, and predictions.
import { addDays, daysBetween, ovulationDay, type CycleSettings } from './cycle';
import { dateKey, fromKey } from './dates';

export type Period = { start: Date; end: Date; length: number };
export type PastCycle = { start: Date; length: number };

export type CycleModel = {
  settings: CycleSettings | null;
  periods: Period[];
  cycles: PastCycle[];
  periodDays: Set<string>;
};

const DEFAULT_CYCLE = 28;
const DEFAULT_PERIOD = 5;

/** Groups logged period days into periods. A one-day gap still counts as the same period. */
export function groupPeriods(days: string[]): Period[] {
  const sorted = [...new Set(days)].sort();
  const periods: Period[] = [];
  for (const key of sorted) {
    const d = fromKey(key);
    const last = periods[periods.length - 1];
    if (last && daysBetween(last.end, d) <= 2) {
      last.end = d;
      last.length = daysBetween(last.start, d) + 1;
    } else {
      periods.push({ start: d, end: d, length: 1 });
    }
  }
  return periods;
}

const avg = (xs: number[]) => xs.reduce((a, b) => a + b, 0) / xs.length;

export function buildModel(periodDayKeys: string[]): CycleModel {
  const periods = groupPeriods(periodDayKeys);
  const periodDays = new Set(periodDayKeys);
  if (periods.length === 0) return { settings: null, periods, cycles: [], periodDays };

  const cycles: PastCycle[] = [];
  for (let i = 0; i + 1 < periods.length; i++) {
    cycles.push({ start: periods[i].start, length: daysBetween(periods[i].start, periods[i + 1].start) });
  }
  // Ignore very short or very long gaps (a missed log) when averaging.
  const usable = cycles.slice(-6).map((c) => c.length).filter((n) => n >= 18 && n <= 60);
  const cycleLength = usable.length ? Math.round(avg(usable)) : DEFAULT_CYCLE;

  // The latest period may still be going on, so it doesn't count towards the average.
  const finished = periods.length > 1 ? periods.slice(-7, -1) : periods;
  const periodLength = Math.min(10, Math.max(2, Math.round(avg(finished.map((p) => p.length))) || DEFAULT_PERIOD));

  return {
    settings: {
      lastPeriodStart: periods[periods.length - 1].start,
      cycleLength: Math.min(60, Math.max(18, cycleLength)),
      periodLength,
    },
    periods,
    cycles,
    periodDays,
  };
}

export type DayKind = 'period' | 'predicted' | 'ovulation' | 'none';

/** How a day is drawn in the week strip and the calendar. */
export function dayKind(model: CycleModel, date: Date, today: Date): DayKind {
  if (model.periodDays.has(dateKey(date))) return 'period';
  const s = model.settings;
  if (!s) return 'none';

  // Estimated ovulation in past cycles: 14 days before the next period started.
  for (const c of model.cycles) {
    if (daysBetween(addDays(c.start, c.length - 14), date) === 0) return 'ovulation';
  }

  const offset = daysBetween(s.lastPeriodStart, date);
  if (offset < 0) return 'none';
  const inCycle = (offset % s.cycleLength) + 1;
  const future = daysBetween(today, date) > 0;
  if (future && inCycle <= s.periodLength) return 'predicted';
  if (inCycle === ovulationDay(s)) return 'ovulation';
  return 'none';
}

/** Start of the next predicted period, moved past today if it's late. */
export function nextPeriodStart(s: CycleSettings, today: Date): Date {
  let next = addDays(s.lastPeriodStart, s.cycleLength);
  while (daysBetween(today, next) < 0 && daysBetween(s.lastPeriodStart, today) < s.cycleLength) {
    next = addDays(next, s.cycleLength);
  }
  return next;
}
