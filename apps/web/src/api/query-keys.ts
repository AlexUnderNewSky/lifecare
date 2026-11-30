import type { IsoDate } from './types';

/** Central query-key factory: keeps cache keys consistent between queries and invalidations. */
export const queryKeys = {
  dashboard: (date: IsoDate) => ['dashboard', date] as const,
  habits: {
    all: ['habits'] as const,
    range: (from: IsoDate, to: IsoDate) => ['habits', from, to] as const,
  },
  mood: {
    all: ['mood'] as const,
    range: (from: IsoDate, to: IsoDate) => ['mood', 'range', from, to] as const,
    stats: (from: IsoDate, to: IsoDate) => ['mood', 'stats', from, to] as const,
  },
  nutrition: {
    all: ['nutrition'] as const,
    meals: (date: IsoDate) => ['nutrition', 'meals', date] as const,
    summary: (from: IsoDate, to: IsoDate) => ['nutrition', 'summary', from, to] as const,
  },
};
