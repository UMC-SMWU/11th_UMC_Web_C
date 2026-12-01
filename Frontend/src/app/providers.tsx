"use client";

import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { ReactQueryDevtools } from "@tanstack/react-query-devtools";
import type { ReactNode } from "react";

const ONE_MINUTE = 60 * 1000;

function makeQueryClient() {
  return new QueryClient({
    defaultOptions: { queries: { staleTime: ONE_MINUTE } },
  });
}

let browserQueryClient: QueryClient | undefined;

// 서버에서는 요청마다 새로 만들어 사용자끼리 캐시가 섞이지 않게 하고,
// 브라우저에서는 하나를 계속 사용해 캐시를 유지해요.
function getQueryClient() {
  if (typeof window === "undefined") return makeQueryClient();
  browserQueryClient ??= makeQueryClient();
  return browserQueryClient;
}

export function Providers({ children }: { children: ReactNode }) {
  return (
    <QueryClientProvider client={getQueryClient()}>
      {children}
      <ReactQueryDevtools initialIsOpen={false} />
    </QueryClientProvider>
  );
}
