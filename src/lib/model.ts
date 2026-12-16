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
  /** True once lengths come from the person's own logged cycles. */
  learned: boolean;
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

export type Fallback = { cycleLength: number; periodLength: number };

/**
 * The cycle and period lengths the person gave during onboarding are used
 * until at least two cycles (or two finished periods) are logged; after that
 * Cyra uses their own averages.
 */
export function buildModel(periodDayKeys: string[], fallback?: Fallback): CycleModel {
  const periods = groupPeriods(periodDayKeys);
  const periodDays = new Set(periodDayKeys);
  if (periods.length === 0) return { settings: null, periods, cycles: [], periodDays, learned: false };

  const cycles: PastCycle[] = [];
  for (let i = 0; i + 1 < periods.length; i++) {
    cycles.push({ start: periods[i].start, length: daysBetween(periods[i].start, periods[i + 1].start) });
  }
  // Ignore very short or very long gaps (a missed log) when averaging.
  const usable = cycles.slice(-6).map((c) => c.length).filter((n) => n >= 18 && n <= 60);
  const learned = usable.length >= 2;
  const cycleLength = learned ? Math.round(avg(usable)) : fallback?.cycleLength ?? (usable.length ? usable[0] : DEFAULT_CYCLE);

  // The latest period may still be going on, so it doesn't count towards the average.
  const finished = periods.slice(-7, -1);
  const periodLength =
    finished.length >= 2
      ? Math.round(avg(finished.map((p) => p.length)))
      : fallback?.periodLength ?? (Math.round(avg((finished.length ? finished : periods).map((p) => p.length))) || DEFAULT_PERIOD);

  return {
    settings: {
      lastPeriodStart: periods[periods.length - 1].start,
      cycleLength: Math.min(60, Math.max(18, cycleLength)),
      periodLength: Math.min(10, Math.max(2, periodLength)),
    },
    periods,
    cycles,
    periodDays,
    learned,
  };
}

/**
 * Where a day sits in its cycle, for the calendar.
 * - period: logged period day
 * - predicted: an expected period day in the future
 * - follicular: after the period, before the fertile window (pre-ovulation)
 * - fertile: the 5 days before ovulation
 * - ovulation: the estimated ovulation day
 * - luteal: after ovulation until the next period (post-ovulation)
 */
export type DayPhase = 'period' | 'predicted' | 'follicular' | 'fertile' | 'ovulation' | 'luteal' | 'none';

/** The fertile window: 4 days before ovulation, ovulation day, and 3 days after. */
export const FERTILE_DAYS_BEFORE = 4;
export const FERTILE_DAYS_AFTER = 3;
/** On the calendar, a period is drawn as its start day plus the 5 days after it. */
export const PERIOD_DAYS_AFTER_START = 5;

export function dayPhase(model: CycleModel, date: Date, today: Date): DayPhase {
  if (model.periodDays.has(dateKey(date))) return 'period';
  const s = model.settings;
  if (!s) return 'none';

  // Find the cycle this day belongs to: a past logged cycle, or the current/predicted ones.
  let start: Date | null = null;
  let length = s.cycleLength;
  for (const c of model.cycles) {
    const off = daysBetween(c.start, date);
    if (off >= 0 && off < c.length) {
      start = c.start;
      length = c.length;
      break;
    }
  }
  if (!start) {
    const offset = daysBetween(s.lastPeriodStart, date);
    if (offset < 0) return 'none';
    const n = Math.floor(offset / s.cycleLength);
    // While the current period is late, don't paint the next cycle over it.
    const sinceLast = daysBetween(s.lastPeriodStart, today);
    if (n >= 1 && sinceLast >= s.cycleLength && daysBetween(today, date) <= 0) return 'none';
    start = addDays(s.lastPeriodStart, n * s.cycleLength);
  }

  const day = daysBetween(start, date) + 1;
  const ovu = Math.max(s.periodLength + 1, length - 14);
  const future = daysBetween(today, date) > 0;
  if (day > length) return 'none';
  if (day <= s.periodLength) {
    // Past days that weren't logged as period aren't guessed at.
    return future ? 'predicted' : 'follicular';
  }
  if (day === ovu) return 'ovulation';
  if (day >= ovu - FERTILE_DAYS_BEFORE && day <= ovu + FERTILE_DAYS_AFTER) return 'fertile';
  if (day < ovu) return 'follicular';
  return 'luteal';
}

/** Key dates of the cycle that contains `today`, plus the next period. */
export function currentCycle(s: CycleSettings, today: Date) {
  const start = s.lastPeriodStart;
  const ovu = ovulationDay(s);
  return {
    start,
    periodEnd: addDays(start, s.periodLength - 1),
    fertileStart: addDays(start, ovu - 1 - FERTILE_DAYS_BEFORE),
    fertileEnd: addDays(start, ovu - 1 + FERTILE_DAYS_AFTER),
    ovulation: addDays(start, ovu - 1),
    nextPeriod: nextPeriodStart(s, today),
  };
}

export type CalendarMark = 'periodStart' | 'period' | 'ovulation' | 'fertile' | 'none';

/**
 * How a day is coloured on the calendar:
 * - periodStart (red): the first day of a logged or predicted period
 * - period (light red): the 5 days after a period starts, and any other logged period day
 * - ovulation (yellow): the estimated ovulation day
 * - fertile (light yellow): 4 days before and 3 days after ovulation
 */
export function calendarMark(model: CycleModel, date: Date, today: Date): CalendarMark {
  // Logged periods show exactly the days that were marked, so editing them is visible.
  if (model.periodDays.has(dateKey(date))) {
    return model.periods.some((p) => daysBetween(p.start, date) === 0) ? 'periodStart' : 'period';
  }
  const s = model.settings;
  if (!s) return 'none';

  // Predicted periods. Past days that weren't logged aren't guessed at.
  const offset = daysBetween(s.lastPeriodStart, date);
  if (offset >= s.cycleLength && daysBetween(today, date) > 0) {
    const inCycle = offset % s.cycleLength;
    if (inCycle === 0) return 'periodStart';
    if (inCycle <= PERIOD_DAYS_AFTER_START) return 'period';
  }

  const phase = dayPhase(model, date, today);
  if (phase === 'ovulation') return 'ovulation';
  if (phase === 'fertile') return 'fertile';
  return 'none';
}

export type DayKind ='period' | 'predicted' | 'ovulation' | 'none';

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
