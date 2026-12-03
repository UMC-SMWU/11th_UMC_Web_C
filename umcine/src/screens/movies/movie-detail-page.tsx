"use client";

import Link from "next/link";
import { useQuery } from "@tanstack/react-query";
import { movieDetailOptions } from "../../api/movies/movie-query-options";
import type { TmdbMovieDetail } from "../../api/movies/models";
import { BookmarkButton } from "../../components/bookmark-button";
import { MovieImage } from "../../components/movies/movie-image";
import { RequestMessage } from "../../components/movies/request-message";
import { getTmdbBackdropUrl, getTmdbPosterUrl, formatRuntime } from "../../utils/movies/tmdb-image";
import { getMovieDetailErrorMessage } from "../../utils/movies/get-movie-detail-error-message";
import { MovieRating } from "../../components/movies/movie-rating";
import { useAuthStore } from "../../stores/auth-store";

// URL 파라미터는 서버의 page.tsx에서 await params로 읽어 props로 전달받습니다.
export function MovieDetailPage({ movieId }: { movieId: string }) {
  const parsedMovieId = Number(movieId);
  const isValidMovieId = Number.isSafeInteger(parsedMovieId) && parsedMovieId > 0;
  const movieDetailQuery = useQuery(movieDetailOptions(parsedMovieId));

  if (!isValidMovieId) return <main className="flex-1"><RequestMessage message="올바르지 않은 영화 번호예요." /></main>;
  if (movieDetailQuery.isPending) return <main className="flex-1"><RequestMessage message={movieDetailQuery.fetchStatus === "paused" ? "인터넷 연결을 기다리고 있어요." : "영화 정보를 불러오는 중이에요."} /></main>;
  if (movieDetailQuery.isError) return (
    <main className="flex-1">
      <RequestMessage message={getMovieDetailErrorMessage(movieDetailQuery.error)} onRetry={() => { void movieDetailQuery.refetch(); }} />
      <Link href="/" className="block text-center text-blue-600">영화 목록으로</Link>
    </main>
  );
  // 다른 영화로 이동하면 별점 입력 상태도 초기화합니다.
  return <MovieDetails key={parsedMovieId} movie={movieDetailQuery.data} />;
}
function MovieDetails({ movie }: { movie: TmdbMovieDetail }) {
  const token = useAuthStore(state => state.accessToken);
  return (
    <main className="flex-1">
      <section className="relative h-90 text-white">
        <MovieImage url={getTmdbBackdropUrl(movie.backdrop_path)} alt="영화 배경" variant="backdrop" sizes="100vw" priority className="absolute inset-0 h-full w-full object-cover" />
        <div className="absolute inset-0 bg-linear-to-t from-black/85 via-black/20 to-black/10" />
        <div className="relative mx-auto flex h-full max-w-7xl flex-col justify-between px-5 py-6 xl:px-0">
          <Link href="/" className="w-fit text-sm">‹ 영화 목록</Link>
          <div>
            <h1 className="text-3xl font-bold sm:text-4xl">{movie.title}</h1>
            <p className="mt-2 text-sm">{movie.original_title}</p>
            <p className="mt-2 text-xs">{movie.release_date || "개봉일 정보 없음"} · {movie.genres.map((genre) => genre.name).join(" · ")} · {formatRuntime(movie.runtime)}</p>
          </div>
        </div>
      </section>
      <div className="mx-auto grid max-w-7xl gap-8 px-5 py-7 md:grid-cols-[200px_1fr] xl:grid-cols-[200px_1fr_360px] xl:px-0">
        <MovieImage url={getTmdbPosterUrl(movie.poster_path)} alt={movie.title + " 포스터"} sizes="200px" priority className="aspect-[2/3] w-50 rounded-lg object-cover shadow-lg" />
        <section>
          <h2 className="text-lg font-bold">{movie.tagline}</h2>
          <p className="mt-4 text-sm leading-7 text-gray-500">{movie.overview || "줄거리 정보가 없어요."}</p>
          <BookmarkButton movieId={movie.id} movieTitle={movie.title} className="mt-5" />
        </section>
        <section className="md:col-span-2 xl:col-span-1 xl:border-l xl:border-gray-200 xl:pl-8">
          <h2 className="font-bold">내 평점</h2>
          <p className="mt-1 text-xs text-gray-400">별점을 남기고, 한 줄로 기록해요.</p>
          <MovieRating key={token ?? "anonymous"} movieId={movie.id} />
        </section>
      </div>
    </main>
  );
}



