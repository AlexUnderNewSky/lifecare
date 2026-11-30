import { api } from '@/api/client';
import type { Habit, HabitInput, IsoDate } from '@/api/types';

export async function fetchHabits(params: { from: IsoDate; to: IsoDate; today: IsoDate }) {
  const { data } = await api.get<Habit[]>('/habits', { params });
  return data;
}

export async function createHabit(input: HabitInput) {
  const { data } = await api.post<Habit>('/habits', input);
  return data;
}

export async function updateHabit(id: string, input: Partial<HabitInput>) {
  const { data } = await api.patch<Habit>(`/habits/${id}`, input);
  return data;
}

export async function deleteHabit(id: string) {
  await api.delete(`/habits/${id}`);
}

export async function setCheckIn(habitId: string, date: IsoDate, done: boolean) {
  const url = `/habits/${habitId}/check-ins/${date}`;
  await (done ? api.put(url) : api.delete(url));
}
