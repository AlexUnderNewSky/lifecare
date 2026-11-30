import dayjs from 'dayjs';
import type { IsoDate } from '@/api/types';

export const ISO_FORMAT = 'YYYY-MM-DD';

export const todayIso = (): IsoDate => dayjs().format(ISO_FORMAT);

export const addDays = (date: IsoDate, days: number): IsoDate =>
  dayjs(date).add(days, 'day').format(ISO_FORMAT);

/** 0 = Sunday … 6 = Saturday */
export const weekdayOf = (date: IsoDate): number => dayjs(date).day();

/** Weeks start on Monday. */
export function startOfWeek(date: IsoDate): IsoDate {
  return addDays(date, -((weekdayOf(date) + 6) % 7));
}

export function weekDates(date: IsoDate): IsoDate[] {
  const start = startOfWeek(date);
  return Array.from({ length: 7 }, (_, i) => addDays(start, i));
}

export const isFuture = (date: IsoDate): boolean => date > todayIso();

export const formatDate = (date: IsoDate, format = 'ddd, D MMM'): string =>
  dayjs(date).format(format);

/** Monday-first order of weekday indexes, for pickers and week grids. */
export const WEEK_ORDER = [1, 2, 3, 4, 5, 6, 0] as const;

export const WEEKDAY_SHORT = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'] as const;

export function greeting(hour = dayjs().hour()): string {
  if (hour < 5) return 'Good night';
  if (hour < 12) return 'Good morning';
  if (hour < 18) return 'Good afternoon';
  return 'Good evening';
}
