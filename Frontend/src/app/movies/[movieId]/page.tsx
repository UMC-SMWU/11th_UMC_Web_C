import type { Metadata } from "next";
import { Suspense } from "react";
import { MovieDetailPage } from "@/views/movies/movie-detail-page";

export const metadata: Metadata = { title: "영화 상세 | UMCine" };

export default function Page({ params }: PageProps<"/movies/[movieId]">) {
  // 영화 번호는 요청을 받아야 알 수 있어서, params를 읽는 부분을 Suspense 안에 둬요.
  return (
    <Suspense
      fallback={<main className="py-20 text-center text-[#969DA8]">영화 정보를 불러오는 중이에요.</main>}
    >
      <MovieDetailScreen params={params} />
    </Suspense>
  );
}

async function MovieDetailScreen({
  params,
}: Pick<PageProps<"/movies/[movieId]">, "params">) {
  const { movieId } = await params;
  return <MovieDetailPage movieId={movieId} />;
}
