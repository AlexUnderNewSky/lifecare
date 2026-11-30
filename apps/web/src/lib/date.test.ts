import { addDays, greeting, startOfWeek, weekDates, weekdayOf } from './date';

describe('date helpers', () => {
  it('adds days across month boundaries', () => {
    expect(addDays('2026-11-30', 1)).toBe('2026-12-01');
    expect(addDays('2026-03-01', -1)).toBe('2026-02-28');
  });

  it('starts weeks on Monday', () => {
    expect(startOfWeek('2026-11-26')).toBe('2026-11-23'); // Thursday → Monday
    expect(startOfWeek('2026-11-29')).toBe('2026-11-23'); // Sunday belongs to the same week
    expect(startOfWeek('2026-11-23')).toBe('2026-11-23');
  });

  it('returns 7 dates Monday → Sunday', () => {
    const dates = weekDates('2026-11-26');
    expect(dates).toHaveLength(7);
    expect(dates[0]).toBe('2026-11-23');
    expect(dates[6]).toBe('2026-11-29');
    expect(weekdayOf(dates[6])).toBe(0);
  });

  it('greets by time of day', () => {
    expect(greeting(8)).toBe('Good morning');
    expect(greeting(14)).toBe('Good afternoon');
    expect(greeting(21)).toBe('Good evening');
  });
});
