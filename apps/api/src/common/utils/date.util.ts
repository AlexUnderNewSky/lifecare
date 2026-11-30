/**
 * Calendar dates travel through the API as ISO strings (YYYY-MM-DD) in the
 * user's local calendar. All arithmetic is done in UTC so results never depend
 * on the server's timezone.
 */
export type IsoDate = string;

export const ISO_DATE_REGEX = /^\d{4}-\d{2}-\d{2}$/;

const MS_PER_DAY = 24 * 60 * 60 * 1000;

export function isValidIsoDate(value: string): boolean {
  if (!ISO_DATE_REGEX.test(value)) return false;
  const date = new Date(`${value}T00:00:00Z`);
  return !Number.isNaN(date.getTime()) && date.toISOString().startsWith(value);
}

export function toUtcDate(value: IsoDate): Date {
  return new Date(`${value}T00:00:00Z`);
}

export function fromUtcDate(date: Date): IsoDate {
  return date.toISOString().slice(0, 10);
}

export function addDays(value: IsoDate, days: number): IsoDate {
  return fromUtcDate(new Date(toUtcDate(value).getTime() + days * MS_PER_DAY));
}

/** 0 = Sunday … 6 = Saturday (same convention as Date#getDay). */
export function weekdayOf(value: IsoDate): number {
  return toUtcDate(value).getUTCDay();
}

export function diffInDays(from: IsoDate, to: IsoDate): number {
  return Math.round((toUtcDate(to).getTime() - toUtcDate(from).getTime()) / MS_PER_DAY);
}

/** Inclusive list of dates between `from` and `to`. */
export function dateRange(from: IsoDate, to: IsoDate): IsoDate[] {
  const days = diffInDays(from, to);
  return Array.from({ length: Math.max(days + 1, 0) }, (_, i) => addDays(from, i));
}

export function todayIso(): IsoDate {
  return fromUtcDate(new Date());
}
