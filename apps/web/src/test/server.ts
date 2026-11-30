import { http, HttpResponse } from 'msw';
import { setupServer } from 'msw/node';
import type { User } from '@/api/types';

export const testUser: User = {
  id: 'user-1',
  email: 'alex@example.com',
  name: 'Alex',
  calorieGoal: 2000,
  proteinGoal: 120,
  carbsGoal: 250,
  fatGoal: 70,
  createdAt: '2026-01-01T00:00:00.000Z',
};

/** Default handlers: no active session. Individual tests override what they need. */
export const server = setupServer(
  http.post('/api/auth/refresh', () =>
    HttpResponse.json({ message: 'Missing refresh token' }, { status: 401 }),
  ),
);
