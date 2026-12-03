"use client";

import { useRouter, useSearchParams } from "next/navigation";
import { useQuery } from "@tanstack/react-query";
import { movieListOptions } from "../../api/movies/movie-query-options";
import { MovieGrid } from "../../components/movies/movie-grid";
import { Pagination } from "../../components/movies/pagination";
import { RequestMessage } from "../../components/movies/request-message";
import { getMovieRequestErrorMessage } from "../../utils/movies/get-movie-request-error-message";
import { readMoviePage } from "../../utils/movies/movie-page";

export function MovieListPage() {
  // validateSearch 대신 useSearchParams로 읽은 값을 직접 검증합니다.
  const searchParams = useSearchParams();
  const page = readMoviePage(searchParams.get("page")) ?? 1;
  const router = useRouter();
  return (
    <main className="mx-auto w-full max-w-7xl flex-1 px-5 pt-7 pb-9 xl:px-0">
      <h1 className="mb-5 text-3xl font-bold">지금 인기 있는 영화</h1>
      <MovieListResults key={page} page={page} onPageChange={(nextPage) => router.push(`/?page=${nextPage}`)} />
    </main>
  );
}

function MovieListResults({ page, onPageChange }: { page: number; onPageChange: (page: number) => void }) {
  const moviesQuery = useQuery(movieListOptions(page));
  const movies = moviesQuery.data?.results ?? [];
  const totalPages = moviesQuery.data?.total_pages ?? 0;

  if (moviesQuery.isPending) return <RequestMessage message={moviesQuery.fetchStatus === "paused" ? "인터넷 연결을 기다리고 있어요." : "영화 목록을 불러오는 중이에요."} />;
  if (moviesQuery.isError) return <RequestMessage message={getMovieRequestErrorMessage(moviesQuery.error)} onRetry={() => { void moviesQuery.refetch(); }} />;
  return (
    <>
      {movies.length === 0 ? <RequestMessage message="조건에 맞는 영화가 없어요." /> : <MovieGrid movies={movies} />}
      <Pagination currentPage={page} totalPages={totalPages} onPageChange={onPageChange} />
    </>
  );
}

