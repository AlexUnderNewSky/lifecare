import { useQuery } from '@tanstack/react-query';
import { api } from '@/api/client';
import { queryKeys } from '@/api/query-keys';
import type { Dashboard, IsoDate } from '@/api/types';

export async function fetchDashboard(date: IsoDate) {
  const { data } = await api.get<Dashboard>('/dashboard', { params: { date } });
  return data;
}

export function useDashboard(date: IsoDate) {
  return useQuery({ queryKey: queryKeys.dashboard(date), queryFn: () => fetchDashboard(date) });
}
