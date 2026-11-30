import { addDays, IsoDate, weekdayOf } from '../common/utils/date.util';

/**
 * Streak rules:
 * - only scheduled weekdays matter; unscheduled days neither extend nor break a streak;
 * - today is "in progress": not having checked in yet today does not break the current streak;
 * - check-ins after `today` are ignored.
 */
export interface StreakInput {
  targetDays: number[];
  doneDates: ReadonlySet<IsoDate>;
  today: IsoDate;
}

export function calculateCurrentStreak({ targetDays, doneDates, today }: StreakInput): number {
  if (targetDays.length === 0 || doneDates.size === 0) return 0;
  const scheduled = new Set(targetDays);
  const earliest = minDate(doneDates);

  let streak = 0;
  for (let day = today; day >= earliest; day = addDays(day, -1)) {
    if (!scheduled.has(weekdayOf(day))) continue;
    if (doneDates.has(day)) {
      streak += 1;
    } else if (day !== today) {
      break;
    }
  }
  return streak;
}

export function calculateLongestStreak({ targetDays, doneDates, today }: StreakInput): number {
  if (targetDays.length === 0 || doneDates.size === 0) return 0;
  const scheduled = new Set(targetDays);

  let best = 0;
  let run = 0;
  for (let day = minDate(doneDates); day <= today; day = addDays(day, 1)) {
    if (!scheduled.has(weekdayOf(day))) continue;
    if (doneDates.has(day)) {
      run += 1;
      best = Math.max(best, run);
    } else if (day !== today) {
      run = 0;
    }
  }
  return best;
}

/** ISO dates compare correctly as strings. */
function minDate(dates: ReadonlySet<IsoDate>): IsoDate {
  let min: IsoDate | undefined;
  for (const date of dates) if (min === undefined || date < min) min = date;
  return min as IsoDate;
}
