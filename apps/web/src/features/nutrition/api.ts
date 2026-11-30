import { api } from '@/api/client';
import type { DailyTotals, IsoDate, Meal, MealInput } from '@/api/types';

export async function fetchMeals(date: IsoDate) {
  const { data } = await api.get<Meal[]>('/nutrition/meals', { params: { date } });
  return data;
}

export async function fetchDailyTotals(from: IsoDate, to: IsoDate) {
  const { data } = await api.get<DailyTotals[]>('/nutrition/summary', { params: { from, to } });
  return data;
}

export async function createMeal(input: MealInput) {
  const { data } = await api.post<Meal>('/nutrition/meals', input);
  return data;
}

export async function updateMeal(id: string, input: Partial<MealInput>) {
  const { data } = await api.patch<Meal>(`/nutrition/meals/${id}`, input);
  return data;
}

export async function deleteMeal(id: string) {
  await api.delete(`/nutrition/meals/${id}`);
}
