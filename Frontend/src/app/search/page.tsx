import type { Metadata } from "next";
import { Suspense } from "react";
import { SearchPage } from "@/views/movies/search-page";

export const metadata: Metadata = { title: "영화 검색 | UMCine" };

export default function Page() {
  // 검색 화면은 useSearchParams로 주소의 검색어를 읽어서 Suspense 안에 둬요.
  return (
    <Suspense
      fallback={<main className="py-20 text-center text-[#969DA8]">검색 화면을 준비하는 중이에요.</main>}
    >
      <SearchPage />
    </Suspense>
  );
}
