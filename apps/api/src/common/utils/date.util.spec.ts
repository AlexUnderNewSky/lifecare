import { addDays, dateRange, diffInDays, isValidIsoDate, weekdayOf } from './date.util';

describe('date.util', () => {
  it('validates ISO calendar dates', () => {
    expect(isValidIsoDate('2026-02-28')).toBe(true);
    expect(isValidIsoDate('2026-02-30')).toBe(false);
    expect(isValidIsoDate('26-02-01')).toBe(false);
    expect(isValidIsoDate('2026-2-1')).toBe(false);
  });

  it('adds days across month and year boundaries', () => {
    expect(addDays('2026-12-31', 1)).toBe('2027-01-01');
    expect(addDays('2026-03-01', -1)).toBe('2026-02-28');
  });

  it('returns weekday index (0 = Sunday)', () => {
    expect(weekdayOf('2026-11-29')).toBe(0);
    expect(weekdayOf('2026-11-26')).toBe(4);
  });

  it('builds inclusive ranges', () => {
    expect(dateRange('2026-01-30', '2026-02-02')).toEqual([
      '2026-01-30',
      '2026-01-31',
      '2026-02-01',
      '2026-02-02',
    ]);
    expect(dateRange('2026-01-02', '2026-01-01')).toEqual([]);
    expect(diffInDays('2026-01-01', '2026-01-08')).toBe(7);
  });
});
