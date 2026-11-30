import { QueryClient } from '@tanstack/react-query';

export function createQueryClient() {
  return new QueryClient({
    defaultOptions: {
      queries: {
        staleTime: 30_000,
        retry: (failureCount, error) => {
          // Don't retry client errors (401/403/404/422…), only network/server failures.
          const status = (error as { response?: { status?: number } }).response?.status;
          return (!status || status >= 500) && failureCount < 2;
        },
        refetchOnWindowFocus: true,
      },
    },
  });
}
