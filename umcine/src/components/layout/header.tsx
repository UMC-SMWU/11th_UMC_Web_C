import { Suspense } from "react";
import Link from "next/link";
import { HeaderAuthButton } from "./header-auth-button";
import { HeaderNav, HeaderNavStatic } from "./header-nav";

// 로고·검색 아이콘처럼 상호작용이 없는 부분은 Server Component로 둡니다.
// 현재 경로(usePathname)와 로그인 상태(localStorage 토큰)가 필요한 부분만 Client Component로 분리했습니다.
export function Header() {
  return (
    <header className="border-b border-gray-100 bg-white">
      <div className="mx-auto flex h-22 max-w-7xl items-center gap-3 px-4 sm:gap-6 sm:px-5 xl:px-0">
        <Link href="/" className="flex shrink-0 items-center gap-2 text-base font-extrabold sm:text-xl">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src="/icons/movie.svg" alt="" className="h-8 w-8 rounded-md border-2 p-1" />
          UMCine
        </Link>
        {/* 동적 경로에서는 pathname을 요청 시점에 알 수 있으므로 Suspense 경계 안에서 렌더링합니다. */}
        <Suspense fallback={<HeaderNavStatic />}>
          <HeaderNav />
        </Suspense>
        <div className="ml-auto flex shrink-0 items-center gap-2 sm:gap-3">
          <Link href="/search" aria-label="영화 검색으로 이동" className="rounded-md border border-gray-200 p-2">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src="/icons/search.svg" alt="" className="h-4 w-4" />
          </Link>
          <HeaderAuthButton />
        </div>
      </div>
    </header>
  );
}
