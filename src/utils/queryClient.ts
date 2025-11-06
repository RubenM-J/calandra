import { QueryClient } from "@tanstack/react-query";

export const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      // try each query twice before erroring
      retry: 2,
      // for most API reads 5 min is a good balance
      staleTime: 5 * 60_000,
      // refetch when the tab gets focus again
      refetchOnWindowFocus: true,
      // refetch when the component is mounted
      refetchOnMount: true,
    },
    mutations: {
      // let *you* decide if/when to retry writes
      retry: false,
    },
  },
});
