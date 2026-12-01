"use client";

import { useQuery } from "@tanstack/react-query";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { getMe } from "@/api/members/me";
import { useAccessToken } from "@/hooks/use-access-token";
import { cn } from "@/utils/cn";

const NAV_ITEMS = [
  { href: "/", label: "영화", exact: true },
  { href: "/search", label: "검색", exact: false },
  { href: "/me", label: "내 정보", exact: false },
];

function Logo() {
  return (
    <div className="flex items-center gap-2">
      <img src="/icons/movie-icons/movie.svg" alt="UMCine 로고" className="h-6 w-6" />
      <span className="text-[20px] font-bold text-black">UMCine</span>
    </div>
  );
}

// 헤더가 준비되기 전(Suspense fallback)에 보여줄 같은 크기의 헤더예요.
export function HeaderFallback() {
  return (
    <header className="flex h-[69px] items-center border-b border-[#eee] bg-white px-8">
      <Logo />
    </header>
  );
}

export function Header() {
  const pathname = usePathname();
  const accessToken = useAccessToken();
  const meQuery = useQuery({
    queryKey: ["members", "me"],
    queryFn: getMe,
    enabled: Boolean(accessToken),
    staleTime: 5 * 60 * 1000,
    retry: false,
  });

  // TanStack Router의 activeProps 대신 현재 주소와 비교해 활성 메뉴를 정해요.
  const isActive = (href: string, exact: boolean) =>
    exact ? pathname === href : pathname.startsWith(href);

  return (
    <header className="flex items-center justify-between border-b border-[#eee] bg-white px-8 py-4">
      <div className="flex items-center gap-8">
        <Logo />
        <nav className="flex gap-5">
          {NAV_ITEMS.map((item) => (
            <Link
              key={item.href}
              href={item.href}
              className={cn(
                "text-[14px] text-[#333]",
                isActive(item.href, item.exact) && "font-bold underline",
              )}
            >
              {item.label}
            </Link>
          ))}
        </nav>
      </div>
      <div className="flex items-center gap-4">
        <button className="flex cursor-pointer items-center">
          <img src="/icons/movie-icons/search.svg" alt="검색" className="h-5 w-5" />
        </button>
        {!accessToken ? (
          <Link
            href="/login"
            className="cursor-pointer rounded-[6px] bg-[#2563EB] px-4 py-2 text-[14px] text-white"
          >
            로그인
          </Link>
        ) : meQuery.isLoading ? (
          <span className="h-10 w-24 animate-pulse rounded-lg bg-gray-200" />
        ) : (
          <Link
            href="/me"
            className="cursor-pointer rounded-[6px] bg-[#2563EB] px-4 py-2 text-[14px] text-white"
          >
            마이페이지
          </Link>
        )}
      </div>
    </header>
  );
}
