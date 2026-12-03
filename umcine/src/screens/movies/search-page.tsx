"use client";

import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { useEffect, useState, type SubmitEvent } from "react";
import { useQuery } from "@tanstack/react-query";
import { movieSearchOptions } from "../../api/movies/movie-query-options";
import { cn } from "../../utils/cn";
import { BookmarkButton } from "../../components/bookmark-button";
import { MovieImage } from "../../components/movies/movie-image";
import { Pagination } from "../../components/movies/pagination";
import { RequestMessage } from "../../components/movies/request-message";
import { getTmdbPosterUrl } from "../../utils/movies/tmdb-image";
import { getMovieRequestErrorMessage } from "../../utils/movies/get-movie-request-error-message";
import { readMoviePage } from "../../utils/movies/movie-page";

function searchHref(query?: string, page?: number) {
  if (!query) return "/search";
  const params = new URLSearchParams({ query });
  if (page) params.set("page", String(page));
  return "/search?" + params.toString();
}

export function SearchPage() {
  const searchParams = useSearchParams();
  const query = searchParams.get("query") ?? "";
  const page = readMoviePage(searchParams.get("page")) ?? 1;
  const router = useRouter();
  const [searchText, setSearchText] = useState(query);
  const normalizedQuery = query.trim();

  useEffect(() => {
    // 뒤로 가기로 바뀐 URL 검색어를 입력창에 반영합니다.
    // oxlint-disable-next-line react/set-state-in-effect
    setSearchText(query);
  }, [query]);

  function handleSubmit(event: SubmitEvent<HTMLFormElement>) {
    event.preventDefault();
    const nextQuery = searchText.trim();
    router.push(searchHref(nextQuery, 1));
  }

  return (
    <main className={cn("mx-auto w-full max-w-7xl flex-1 px-5 pb-10 xl:px-0", normalizedQuery ? "pt-7" : "pt-28 md:pt-52")}>
      <h1 className={cn("mb-5 text-3xl font-bold", !normalizedQuery && "text-center")}>{normalizedQuery ? "영화 검색" : "어떤 영화를 찾고 있나요?"}</h1>
      <form onSubmit={handleSubmit} className={cn("flex items-center gap-3 rounded-lg bg-white p-3", !normalizedQuery && "mx-auto max-w-3xl border shadow-lg")}>
        <img src="/icons/search.svg" alt="" className="h-5 w-5 shrink-0" />
        <input aria-label="검색어" placeholder="예: 스파이더맨" value={searchText} onChange={(event) => setSearchText(event.target.value)} className="min-w-0 flex-1 text-sm outline-none placeholder:text-gray-400" />
        {searchText && <button type="button" aria-label="검색어 지우기" onClick={() => { setSearchText(""); router.push(searchHref()); }} className="px-2 text-gray-500">×</button>}
        <button type="submit" className="shrink-0 rounded-md bg-[#191b20] px-4 py-2 text-sm text-white">{normalizedQuery ? "다시 검색" : "검색"}</button>
      </form>
      {(
        <SearchResults key={normalizedQuery + ":" + page} query={normalizedQuery} page={page}
          onPageChange={(nextPage) => router.push(searchHref(normalizedQuery, nextPage))} />
      )}
    </main>
  );
}

function SearchResults({ query, page, onPageChange }: { query: string; page: number; onPageChange: (page: number) => void }) {
  const searchQuery = useQuery(movieSearchOptions(query, page));
  const movies = searchQuery.data?.results ?? [];
  const totalPages = searchQuery.data?.total_pages ?? 0;
  const totalResults = searchQuery.data?.total_results ?? 0;

  // enabled:false인 쿼리도 isPending일 수 있으므로 빈 검색어를 먼저 확인합니다.
  if (!query) return <RequestMessage message="검색어를 입력해 주세요." />;
  if (searchQuery.isLoading) return <RequestMessage message="검색 결과를 불러오는 중이에요." />;
  if (searchQuery.isError) return <RequestMessage message={getMovieRequestErrorMessage(searchQuery.error)} onRetry={() => { void searchQuery.refetch(); }} />;
  if (searchQuery.isPending) return <RequestMessage message="인터넷 연결을 기다리고 있어요." />;
  return (
    <>
      <div className="mt-6 mb-3 flex items-center justify-between gap-4">
        <h2 className="font-bold">‘{query}’ 검색 결과</h2>
        <p aria-live="polite" className="shrink-0 text-xs text-gray-500">영화 {totalResults}편</p>
      </div>
      {movies.length === 0 ? <RequestMessage message="조건에 맞는 영화가 없어요." /> : (
        <ul className="grid gap-x-10 md:grid-cols-2">
          {movies.map((movie) => (
            <li key={movie.id} className="flex gap-4 border-t border-gray-200 py-5">
              <Link href={`/movies/${movie.id}`} aria-label={movie.title + " 포스터 상세 보기"} className="shrink-0">
                <MovieImage url={getTmdbPosterUrl(movie.poster_path)} alt={movie.title + " 포스터"} className="h-44 w-28 rounded-lg object-cover sm:h-48 sm:w-32" />
              </Link>
              <div className="min-w-0">
                <h3 className="text-sm font-bold">{movie.title}</h3>
                <BookmarkButton movieId={movie.id} movieTitle={movie.title} className="mt-2" />
                <p className="mt-2 text-xs text-gray-500">{movie.original_title}</p>
                <p className="mt-1 text-xs text-gray-500">{movie.release_date || "개봉일 정보 없음"}</p>
                <p className="mt-3 text-xs leading-5 text-gray-500">{movie.overview || "줄거리 정보가 없어요."}</p>
                <Link href={`/movies/${movie.id}`} className="mt-5 inline-block text-xs font-bold text-blue-600" aria-label={movie.title + " 상세 보기"}>상세 보기 →</Link>
              </div>
            </li>
          ))}
        </ul>
      )}
      <Pagination currentPage={page} totalPages={totalPages} onPageChange={onPageChange} />
    </>
  );
}

