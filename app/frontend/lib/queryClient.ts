import { QueryClient } from "@tanstack/react-query";

/**
 * Shared React Query client.
 * Conservative defaults: cache API reads for 30s, retry once, no refetch storms.
 */
export const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      staleTime: 30_000,
      retry: 1,
      refetchOnWindowFocus: false,
    },
  },
});
