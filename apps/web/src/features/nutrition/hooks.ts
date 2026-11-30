import { keepPreviousData, useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { queryKeys } from '@/api/query-keys';
import type { IsoDate, MealInput } from '@/api/types';
import { createMeal, deleteMeal, fetchDailyTotals, fetchMeals, updateMeal } from './api';

export function useMeals(date: IsoDate) {
  return useQuery({ queryKey: queryKeys.nutrition.meals(date), queryFn: () => fetchMeals(date) });
}

export function useDailyTotals(from: IsoDate, to: IsoDate) {
  return useQuery({
    queryKey: queryKeys.nutrition.summary(from, to),
    queryFn: () => fetchDailyTotals(from, to),
    placeholderData: keepPreviousData,
  });
}

function useInvalidateNutrition() {
  const queryClient = useQueryClient();
  return () =>
    Promise.all([
      queryClient.invalidateQueries({ queryKey: queryKeys.nutrition.all }),
      queryClient.invalidateQueries({ queryKey: ['dashboard'] }),
    ]);
}

export function useSaveMeal() {
  const invalidate = useInvalidateNutrition();
  return useMutation({
    mutationFn: ({ id, input }: { id?: string; input: MealInput }) =>
      id ? updateMeal(id, input) : createMeal(input),
    onSuccess: invalidate,
  });
}

export function useDeleteMeal() {
  const invalidate = useInvalidateNutrition();
  return useMutation({ mutationFn: deleteMeal, onSuccess: invalidate });
}
