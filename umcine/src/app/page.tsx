import { Suspense } from "react";
import type { Metadata } from "next";
import { MovieListPage } from "../screens/movies/movie-list-page";
import { RequestMessage } from "../components/movies/request-message";

export const metadata: Metadata = {
  title: { absolute: "UMCine | 인기 영화" },
  description: "지금 인기 있는 영화를 한눈에 둘러보세요.",
};

// page.tsx는 Server Component로 두고, ?page 쿼리를 읽는 화면만 Client Component로 분리합니다.
// useSearchParams는 요청 시점에 결정되므로 Suspense 경계 안에서 렌더링합니다.
export default function HomePage() {
  return (
    <Suspense fallback={<RequestMessage message="영화 목록을 불러오는 중이에요." />}>
      <MovieListPage />
    </Suspense>
  );
}
