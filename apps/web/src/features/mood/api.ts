import { api } from '@/api/client';
import type { IsoDate, MoodEntry, MoodInput, MoodStats } from '@/api/types';

export async function fetchMoodRange(from: IsoDate, to: IsoDate) {
  const { data } = await api.get<MoodEntry[]>('/mood', { params: { from, to } });
  return data;
}

export async function fetchMoodStats(from: IsoDate, to: IsoDate) {
  const { data } = await api.get<MoodStats>('/mood/stats', { params: { from, to } });
  return data;
}

export async function upsertMood(date: IsoDate, input: MoodInput) {
  const { data } = await api.put<MoodEntry>(`/mood/${date}`, input);
  return data;
}

export async function deleteMood(date: IsoDate) {
  await api.delete(`/mood/${date}`);
}
