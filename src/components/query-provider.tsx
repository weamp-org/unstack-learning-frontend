"use client";

import { useAuth } from "@clerk/nextjs";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { ReactQueryDevtools } from "@tanstack/react-query-devtools";
import { useState } from "react";

function createQueryClient() {
  return new QueryClient({
    defaultOptions: {
      queries: {
        staleTime: 30_000,
        refetchOnWindowFocus: true,
      },
    },
  });
}

export function QueryProvider({ children }: { children: React.ReactNode }) {
  const { isLoaded, userId } = useAuth();
  const sessionKey = isLoaded ? (userId ?? "signed-out") : "loading";

  // Remount the provider (and its cache) for each identity. Query keys are
  // user-agnostic (["me"], ["requests", "mine"]), so reusing the cache across
  // an account switch would show the previous user's data until a reload.
  return (
    <SessionQueryProvider key={sessionKey}>{children}</SessionQueryProvider>
  );
}

function SessionQueryProvider({ children }: { children: React.ReactNode }) {
  const [queryClient] = useState(createQueryClient);

  return (
    <QueryClientProvider client={queryClient}>
      {children}
      {process.env.NODE_ENV === "development" ? (
        <ReactQueryDevtools initialIsOpen={false} />
      ) : null}
    </QueryClientProvider>
  );
}
