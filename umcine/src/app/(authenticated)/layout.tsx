"use client";

import { useEffect, type ReactNode } from "react";
import { useRouter } from "next/navigation";
import { useAuthStore } from "../../stores/auth-store";

// TanStack Router의 _auth 레이아웃 + beforeLoad를 대신합니다.
// 토큰은 localStorage에만 있으므로 서버가 아닌 브라우저에서 확인합니다.
export default function AuthLayout({ children }: { children: ReactNode }) {
  const router = useRouter();
  const token = useAuthStore((state) => state.accessToken);
  const hasHydrated = useAuthStore((state) => state.hasHydrated);
  const isReady = hasHydrated && !!token;

  useEffect(() => {
    if (hasHydrated && !token) router.replace("/login");
  }, [hasHydrated, token, router]);

  // children을 항상 렌더링해야 Next.js가 하위 페이지 세그먼트를 미리 준비(검증)할 수 있습니다.
  // 토큰을 확인하기 전에는 화면에서 숨기고, 회원 API query도 토큰이 없으면 실행되지 않습니다.
  return (
    <>
      {!isReady && <main className="account-main" role="status">로그인 상태를 확인하는 중이에요.</main>}
      <div className={isReady ? "flex flex-1 flex-col" : "hidden"}>{children}</div>
    </>
  );
}
