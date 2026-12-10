// Cycle maths. Day 1 is the first day of the period.
// The luteal phase stays about 14 days, so ovulation is estimated at
// cycleLength - 14; the follicular phase is the part that varies.

export type Phase = 'period' | 'follicular' | 'luteal';

export type CycleSettings = {
  lastPeriodStart: Date;
  cycleLength: number;
  periodLength: number;
};

export type UpcomingEvent = {
  kind: 'follicular' | 'ovulation' | 'luteal' | 'period';
  label: string;
  date: Date;
};

const DAY = 24 * 60 * 60 * 1000;

export function startOfDay(d: Date): Date {
  return new Date(d.getFullYear(), d.getMonth(), d.getDate());
}

export function addDays(d: Date, n: number): Date {
  const r = startOfDay(d);
  r.setDate(r.getDate() + n);
  return r;
}

export function daysBetween(a: Date, b: Date): number {
  return Math.round((startOfDay(b).getTime() - startOfDay(a).getTime()) / DAY);
}

export function ovulationDay(s: CycleSettings): number {
  return Math.max(s.periodLength + 1, s.cycleLength - 14);
}

/** Cycle day for a date, 1-based. Can exceed cycleLength when the period is late. */
export function cycleDay(s: CycleSettings, date: Date): number {
  return daysBetween(s.lastPeriodStart, date) + 1;
}

export function phaseForDay(s: CycleSettings, day: number): Phase {
  if (day <= s.periodLength) return 'period';
  if (day <= ovulationDay(s)) return 'follicular';
  return 'luteal';
}

export type DayState = 'period' | 'predicted' | 'ovulation' | 'none';

/** How a calendar or week-strip day is drawn. */
export function dayState(s: CycleSettings, date: Date, today: Date): DayState {
  const offset = daysBetween(s.lastPeriodStart, date);
  if (offset < 0) return 'none';
  const inCycle = (offset % s.cycleLength) + 1;
  const cycleIndex = Math.floor(offset / s.cycleLength);
  const isFuture = daysBetween(today, date) > 0;
  if (inCycle <= s.periodLength) {
    if (cycleIndex === 0 && !isFuture) return 'period';
    return 'predicted';
  }
  if (inCycle === ovulationDay(s)) return 'ovulation';
  return 'none';
}

export function upcomingEvents(s: CycleSettings, today: Date, count = 3): UpcomingEvent[] {
  const events: UpcomingEvent[] = [];
  for (let cycle = 0; cycle < 3; cycle++) {
    const start = addDays(s.lastPeriodStart, cycle * s.cycleLength);
    events.push(
      { kind: 'follicular', label: 'Follicular', date: addDays(start, s.periodLength) },
      { kind: 'ovulation', label: 'Ovulation', date: addDays(start, ovulationDay(s) - 1) },
      { kind: 'luteal', label: 'Luteal', date: addDays(start, ovulationDay(s)) },
      { kind: 'period', label: 'Next period', date: addDays(start, s.cycleLength) },
    );
  }
  return events
    .filter((e) => daysBetween(today, e.date) > 0)
    // Luteal start is the day after ovulation; skip it so the cards stay varied.
    .filter((e) => e.kind !== 'luteal')
    .sort((a, b) => a.date.getTime() - b.date.getTime())
    .slice(0, count);
}

export type OrbView = { kicker: string; num: string; tag: string };

const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
export const shortDate = (d: Date) => `${MONTHS[d.getMonth()]} ${d.getDate()}`;

/** The countdown view of the centre circle. */
export function countdown(s: CycleSettings, today: Date): OrbView {
  const day = cycleDay(s, today);
  const ovu = ovulationDay(s);
  if (day > s.cycleLength) {
    const late = day - s.cycleLength;
    return { kicker: 'Period is', num: String(late), tag: late === 1 ? 'day late' : 'days late' };
  }
  if (day < ovu) {
    const n = ovu - day;
    const date = addDays(today, n);
    if (n === 1) return { kicker: 'Ovulation', num: '1', tag: `day · ${shortDate(date)}` };
    return { kicker: 'Ovulation in', num: String(n), tag: `days · ${shortDate(date)}` };
  }
  if (day === ovu) return { kicker: 'Ovulation', num: String(today.getDate()), tag: 'likely today' };
  const n = s.cycleLength - day + 1;
  const date = addDays(today, n);
  return { kicker: 'Period in', num: String(n), tag: `${n === 1 ? 'day' : 'days'} · ${shortDate(date)}` };
}

export const PHASE_LABEL: Record<Phase, string> = {
  period: 'Period',
  follicular: 'Follicular',
  luteal: 'Luteal',
};
