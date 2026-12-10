import { addDays, startOfDay, type CycleSettings } from './cycle';

// Sample data until logging is saved on the phone: today is cycle day 2
// of a 28-day cycle with a 5-day period.
export function sampleSettings(today = new Date()): CycleSettings {
  return { lastPeriodStart: addDays(startOfDay(today), -1), cycleLength: 28, periodLength: 5 };
}
