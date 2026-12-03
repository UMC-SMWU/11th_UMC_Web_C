import { isServer, QueryClient } from "@tanstack/react-query";

export const ONE_MINUTE = 60 * 1000;

function makeQueryClient() {
  return new QueryClient({
    defaultOptions: {
      queries: {
        staleTime: ONE_MINUTE,
        gcTime: 5 * ONE_MINUTE,
        retry: 1,
      },
    },
  });
}

let browserQueryClient: QueryClient | undefined;

// 서버에서는 요청마다 새 QueryClient를 만들어 사용자 간 캐시가 섞이지 않게 하고,
// 브라우저에서는 하나를 재사용해 화면 이동 중에도 같은 캐시를 사용합니다.
export function getQueryClient() {
  if (isServer) return makeQueryClient();
  browserQueryClient ??= makeQueryClient();
  return browserQueryClient;
}
