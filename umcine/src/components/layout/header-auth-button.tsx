"use client";

import Link from "next/link";
import { useAuthStore } from "../../stores/auth-store";
import { useMeQuery } from "../../hooks/use-me-query";

const BUTTON = "whitespace-nowrap rounded-md bg-blue-600 px-3 py-2 text-xs sm:px-4 font-bold text-white";

export function HeaderAuthButton() {
  const accessToken = useAuthStore((state) => state.accessToken);
  const hasHydrated = useAuthStore((state) => state.hasHydrated);
  const meQuery = useMeQuery();
  // 서버와 첫 렌더링에서는 토큰을 알 수 없으므로 로딩 모양을 보여 줍니다.
  if (!hasHydrated || (accessToken && meQuery.isLoading)) {
    return <span aria-label="로그인 상태 확인 중" className="h-8 w-20 animate-pulse rounded-md bg-gray-200" />;
  }
  return accessToken
    ? <Link href="/my" className={BUTTON}>마이페이지</Link>
    : <Link href="/login" className={BUTTON}>로그인</Link>;
}
