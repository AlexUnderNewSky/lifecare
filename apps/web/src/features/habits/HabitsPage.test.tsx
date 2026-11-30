import { screen, waitFor, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { http, HttpResponse } from 'msw';
import type { Habit } from '@/api/types';
import { formatDate, todayIso } from '@/lib/date';
import { server } from '@/test/server';
import { renderWithProviders } from '@/test/utils';
import { HabitsPage } from './HabitsPage';

const today = todayIso();

const habit: Habit = {
  id: 'habit-1',
  name: 'Drink water',
  description: '8 glasses',
  color: '#2196f3',
  targetDays: [0, 1, 2, 3, 4, 5, 6],
  checkIns: [],
  currentStreak: 3,
  longestStreak: 7,
  createdAt: '2026-01-01T00:00:00.000Z',
};

describe('HabitsPage', () => {
  it('renders habits with streaks', async () => {
    server.use(http.get('/api/habits', () => HttpResponse.json([habit])));
    renderWithProviders(<HabitsPage />);

    expect(await screen.findByText('Drink water')).toBeInTheDocument();
    expect(screen.getByText('3 day streak')).toBeInTheDocument();
    expect(screen.getByText('Best: 7')).toBeInTheDocument();
  });

  it('shows an empty state when there are no habits', async () => {
    server.use(http.get('/api/habits', () => HttpResponse.json([])));
    renderWithProviders(<HabitsPage />);

    expect(await screen.findByText('No habits yet')).toBeInTheDocument();
  });

  it('checks in optimistically and calls the API', async () => {
    const checkIns: string[] = [];
    const checkIn = vi.fn();
    // Never-resolving until released, so we can observe the optimistic state before the server answers.
    let release!: () => void;
    const serverAnswered = new Promise<void>((resolve) => (release = resolve));

    server.use(
      http.get('/api/habits', () => HttpResponse.json([{ ...habit, checkIns }])),
      http.put('/api/habits/:id/check-ins/:date', async ({ params }) => {
        checkIn(params);
        await serverAnswered;
        checkIns.push(params.date as string);
        return new HttpResponse(null, { status: 204 });
      }),
    );
    const user = userEvent.setup();
    renderWithProviders(<HabitsPage />);

    const todayButton = await screen.findByRole('button', {
      name: `Drink water on ${formatDate(today, 'dddd, D MMM')}`,
    });
    expect(todayButton).toHaveAttribute('aria-pressed', 'false');

    await user.click(todayButton);

    // UI flips before the request completes…
    await waitFor(() => expect(todayButton).toHaveAttribute('aria-pressed', 'true'));
    expect(checkIn).toHaveBeenCalledWith({ id: 'habit-1', date: today });

    // …and stays checked after the server confirms and the list is refetched.
    release();
    await waitFor(() => expect(screen.getByText(/^1\/\d this week$/)).toBeInTheDocument());
    expect(todayButton).toHaveAttribute('aria-pressed', 'true');
  });

  it('rolls back the optimistic update when the API fails', async () => {
    server.use(
      http.get('/api/habits', () => HttpResponse.json([habit])),
      http.put('/api/habits/:id/check-ins/:date', () =>
        HttpResponse.json({ message: 'Server exploded' }, { status: 500 }),
      ),
    );
    const user = userEvent.setup();
    renderWithProviders(<HabitsPage />);

    const todayButton = await screen.findByRole('button', {
      name: `Drink water on ${formatDate(today, 'dddd, D MMM')}`,
    });
    await user.click(todayButton);

    expect(await screen.findByText('Server exploded')).toBeInTheDocument();
    expect(todayButton).toHaveAttribute('aria-pressed', 'false');
  });

  it('validates the new habit form', async () => {
    server.use(http.get('/api/habits', () => HttpResponse.json([])));
    const user = userEvent.setup();
    renderWithProviders(<HabitsPage />);

    await user.click(await screen.findByRole('button', { name: 'New habit' }));
    const dialog = await screen.findByRole('dialog');
    await user.click(within(dialog).getByRole('button', { name: 'Create habit' }));

    expect(await within(dialog).findByText('Name is required')).toBeInTheDocument();
  });
});
