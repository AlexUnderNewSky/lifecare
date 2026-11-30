import { keepPreviousData, useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { queryKeys } from '@/api/query-keys';
import type { IsoDate, MoodInput } from '@/api/types';
import { deleteMood, fetchMoodRange, fetchMoodStats, upsertMood } from './api';

export function useMoodRange(from: IsoDate, to: IsoDate) {
  return useQuery({
    queryKey: queryKeys.mood.range(from, to),
    queryFn: () => fetchMoodRange(from, to),
    placeholderData: keepPreviousData,
  });
}

export function useMoodStats(from: IsoDate, to: IsoDate) {
  return useQuery({
    queryKey: queryKeys.mood.stats(from, to),
    queryFn: () => fetchMoodStats(from, to),
    placeholderData: keepPreviousData,
  });
}

function useInvalidateMood() {
  const queryClient = useQueryClient();
  return () =>
    Promise.all([
      queryClient.invalidateQueries({ queryKey: queryKeys.mood.all }),
      queryClient.invalidateQueries({ queryKey: ['dashboard'] }),
    ]);
}

export function useSaveMood() {
  const invalidate = useInvalidateMood();
  return useMutation({
    mutationFn: ({ date, input }: { date: IsoDate; input: MoodInput }) => upsertMood(date, input),
    onSuccess: invalidate,
  });
}

export function useDeleteMood() {
  const invalidate = useInvalidateMood();
  return useMutation({ mutationFn: deleteMood, onSuccess: invalidate });
}
