import { useMutation, useQuery, useQueryClient, type QueryKey } from '@tanstack/react-query';
import { queryKeys } from '@/api/query-keys';
import type { Dashboard, Habit, HabitInput, IsoDate } from '@/api/types';
import { todayIso } from '@/lib/date';
import { createHabit, deleteHabit, fetchHabits, setCheckIn, updateHabit } from './api';

export function useHabits(from: IsoDate, to: IsoDate) {
  return useQuery({
    queryKey: queryKeys.habits.range(from, to),
    queryFn: () => fetchHabits({ from, to, today: todayIso() }),
  });
}

function useInvalidateHabits() {
  const queryClient = useQueryClient();
  return () =>
    Promise.all([
      queryClient.invalidateQueries({ queryKey: queryKeys.habits.all }),
      queryClient.invalidateQueries({ queryKey: ['dashboard'] }),
    ]);
}

export function useSaveHabit() {
  const invalidate = useInvalidateHabits();
  return useMutation({
    mutationFn: ({ id, input }: { id?: string; input: HabitInput }) =>
      id ? updateHabit(id, input) : createHabit(input),
    onSuccess: invalidate,
  });
}

export function useDeleteHabit() {
  const invalidate = useInvalidateHabits();
  return useMutation({ mutationFn: deleteHabit, onSuccess: invalidate });
}

interface ToggleVars {
  habitId: string;
  date: IsoDate;
  done: boolean;
}

/**
 * Optimistic check-in toggle: the UI updates instantly in every cached habits list and the
 * dashboard, rolls back on error, and re-syncs with the server (streaks) when settled.
 */
export function useToggleCheckIn() {
  const queryClient = useQueryClient();
  const invalidate = useInvalidateHabits();

  return useMutation({
    mutationFn: ({ habitId, date, done }: ToggleVars) => setCheckIn(habitId, date, done),
    onMutate: async ({ habitId, date, done }) => {
      await Promise.all([
        queryClient.cancelQueries({ queryKey: queryKeys.habits.all }),
        queryClient.cancelQueries({ queryKey: ['dashboard'] }),
      ]);

      const habitSnapshots = queryClient.getQueriesData<Habit[]>({
        queryKey: queryKeys.habits.all,
      });
      const dashboardSnapshots = queryClient.getQueriesData<Dashboard>({ queryKey: ['dashboard'] });

      for (const [key, habits] of habitSnapshots) {
        const [, from, to] = key as [string, IsoDate, IsoDate];
        if (!habits || date < from || date > to) continue;
        queryClient.setQueryData<Habit[]>(
          key,
          habits.map((habit) =>
            habit.id !== habitId
              ? habit
              : {
                  ...habit,
                  checkIns: done
                    ? [...new Set([...habit.checkIns, date])].sort()
                    : habit.checkIns.filter((d) => d !== date),
                },
          ),
        );
      }

      for (const [key, dashboard] of dashboardSnapshots) {
        if (!dashboard || dashboard.date !== date) continue;
        const items = dashboard.habits.items.map((item) =>
          item.id === habitId ? { ...item, done } : item,
        );
        queryClient.setQueryData<Dashboard>(key, {
          ...dashboard,
          habits: {
            ...dashboard.habits,
            items,
            completed: items.filter((item) => item.scheduled && item.done).length,
          },
        });
      }

      return { snapshots: [...habitSnapshots, ...dashboardSnapshots] as [QueryKey, unknown][] };
    },
    onError: (_error, _vars, context) => {
      context?.snapshots.forEach(([key, data]) => queryClient.setQueryData(key, data));
    },
    onSettled: invalidate,
  });
}
