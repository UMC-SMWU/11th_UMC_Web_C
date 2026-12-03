import { Suspense } from "react";
import type { Metadata } from "next";
import { SearchPage } from "../../screens/movies/search-page";

export const metadata: Metadata = {
  title: "영화 검색",
  description: "제목으로 보고 싶은 영화를 찾아보세요.",
};

export default function Page() {
  return (
    <Suspense fallback={<main className="flex-1" />}>
      <SearchPage />
    </Suspense>
  );
}
