"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { cn } from "../../utils/cn";

const ACTIVE = "font-bold text-gray-950 underline underline-offset-4";
const LINKS = [
  { href: "/", label: "영화", isActive: (path: string) => path === "/" || path.startsWith("/movies/") },
  { href: "/search", label: "검색", isActive: (path: string) => path === "/search" },
  { href: "/members", label: "회원", isActive: (path: string) => path === "/members" },
  { href: "/my", label: "내 정보", isActive: (path: string) => path.startsWith("/my") },
];

function NavLinks({ pathname }: { pathname: string | null }) {
  return (
    <nav aria-label="주 메뉴" className="flex shrink-0 gap-2 whitespace-nowrap text-xs sm:text-sm sm:gap-4">
      {LINKS.map((link) => (
        <Link key={link.href} href={link.href} className={cn("text-gray-500", pathname !== null && link.isActive(pathname) && ACTIVE)}>
          {link.label}
        </Link>
      ))}
    </nav>
  );
}

export function HeaderNav() {
  return <NavLinks pathname={usePathname()} />;
}

// Suspense fallback: 현재 경로 표시 없이 메뉴만 먼저 보여 줍니다.
export function HeaderNavStatic() {
  return <NavLinks pathname={null} />;
}
