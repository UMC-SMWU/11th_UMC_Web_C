"use client";

import { useRouter } from "next/navigation";
import { useEffect, type ReactNode } from "react";
import { useAccessToken } from "@/hooks/use-access-token";
import { useIsClient } from "@/hooks/use-is-client";

// 로그인한 사용자만 볼 수 있는 페이지를 감싸요. (TanStack Router의 beforeLoad 역할)
// 토큰이 localStorage에 있어서 서버가 아닌 브라우저에서 확인해요.
export function AuthGuard({ children }: { children: ReactNode }) {
  const router = useRouter();
  const isClient = useIsClient();
  const accessToken = useAccessToken();

  useEffect(() => {
    if (isClient && !accessToken) router.replace("/login");
  }, [isClient, accessToken, router]);

  if (!isClient || !accessToken) {
    return (
      <main className="py-20 text-center text-[#969DA8]">
        로그인 정보를 확인하는 중이에요.
      </main>
    );
  }

  return children;
}
