import { calculateCurrentStreak, calculateLongestStreak } from './streak.util';

const EVERY_DAY = [0, 1, 2, 3, 4, 5, 6];
const WEEKDAYS = [1, 2, 3, 4, 5]; // Mon–Fri

// 2026-11-26 is a Thursday.
const TODAY = '2026-11-26';

const done = (...dates: string[]) => new Set(dates);

describe('calculateCurrentStreak', () => {
  it('returns 0 without check-ins', () => {
    expect(calculateCurrentStreak({ targetDays: EVERY_DAY, doneDates: done(), today: TODAY })).toBe(
      0,
    );
  });

  it('counts consecutive days including today', () => {
    const doneDates = done('2026-11-24', '2026-11-25', '2026-11-26');
    expect(calculateCurrentStreak({ targetDays: EVERY_DAY, doneDates, today: TODAY })).toBe(3);
  });

  it('does not break the streak when today is not checked yet', () => {
    const doneDates = done('2026-11-24', '2026-11-25');
    expect(calculateCurrentStreak({ targetDays: EVERY_DAY, doneDates, today: TODAY })).toBe(2);
  });

  it('breaks on a missed scheduled day', () => {
    const doneDates = done('2026-11-22', '2026-11-23', '2026-11-25', '2026-11-26');
    expect(calculateCurrentStreak({ targetDays: EVERY_DAY, doneDates, today: TODAY })).toBe(2);
  });

  it('skips unscheduled days (weekend for a Mon–Fri habit)', () => {
    // Thu 19, Fri 20, (Sat 21, Sun 22 skipped), Mon 23 … Thu 26
    const doneDates = done(
      '2026-11-19',
      '2026-11-20',
      '2026-11-23',
      '2026-11-24',
      '2026-11-25',
      '2026-11-26',
    );
    expect(calculateCurrentStreak({ targetDays: WEEKDAYS, doneDates, today: TODAY })).toBe(6);
  });

  it('ignores future check-ins', () => {
    const doneDates = done('2026-11-26', '2026-11-27', '2026-11-28');
    expect(calculateCurrentStreak({ targetDays: EVERY_DAY, doneDates, today: TODAY })).toBe(1);
  });

  it('returns 0 for a habit without scheduled days', () => {
    expect(
      calculateCurrentStreak({ targetDays: [], doneDates: done('2026-11-26'), today: TODAY }),
    ).toBe(0);
  });
});

describe('calculateLongestStreak', () => {
  it('finds the longest run in history', () => {
    const doneDates = done(
      '2026-11-01',
      '2026-11-02',
      '2026-11-03',
      '2026-11-04', // run of 4
      '2026-11-10',
      '2026-11-11', // run of 2
      '2026-11-25',
      '2026-11-26', // current run of 2
    );
    expect(calculateLongestStreak({ targetDays: EVERY_DAY, doneDates, today: TODAY })).toBe(4);
  });

  it('respects the schedule across weekends', () => {
    // Fri 13, Mon 16, Tue 17 → 3 in a row for a Mon–Fri habit
    const doneDates = done('2026-11-13', '2026-11-16', '2026-11-17');
    expect(calculateLongestStreak({ targetDays: WEEKDAYS, doneDates, today: TODAY })).toBe(3);
  });

  it('equals the current streak when it is the best one', () => {
    const doneDates = done('2026-11-23', '2026-11-24', '2026-11-25');
    const input = { targetDays: EVERY_DAY, doneDates, today: TODAY };
    expect(calculateLongestStreak(input)).toBe(3);
    expect(calculateCurrentStreak(input)).toBe(3);
  });
});
