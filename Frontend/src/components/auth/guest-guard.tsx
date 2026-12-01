"use client";

import { useRouter } from "next/navigation";
import { useEffect, type ReactNode } from "react";
import { useAccessToken } from "@/hooks/use-access-token";

// 로그인한 사용자가 로그인 페이지를 열면 홈으로 보내요.
export function GuestGuard({ children }: { children: ReactNode }) {
  const router = useRouter();
  const accessToken = useAccessToken();

  useEffect(() => {
    if (accessToken) router.replace("/");
  }, [accessToken, router]);

  if (accessToken) return null;

  return children;
}
