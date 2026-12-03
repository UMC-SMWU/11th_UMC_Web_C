import Link from "next/link";
import type { TmdbMovieListItem } from "../../api/movies/models";
import { getTmdbPosterUrl } from "../../utils/movies/tmdb-image";
import { BookmarkButton } from "../bookmark-button";
import { MovieImage } from "./movie-image";

export function MovieCard({ movie, priority = false }: { movie: TmdbMovieListItem; priority?: boolean }) {
  return (
    <article className="min-w-0">
      <div className="relative">
        <Link href={`/movies/${movie.id}`} aria-label={movie.title + " 상세 보기"}>
          <MovieImage url={getTmdbPosterUrl(movie.poster_path)} alt={movie.title + " 포스터"} priority={priority} className="aspect-[240/276] w-full rounded-lg object-cover" />
        </Link>
        <BookmarkButton movieId={movie.id} movieTitle={movie.title} iconOnly className="absolute top-3 right-3" />
      </div>
      <h2 className="mt-2 text-sm font-bold">
        <Link href={`/movies/${movie.id}`}>{movie.title}</Link>
      </h2>
      <p className="mt-0.5 text-xs text-gray-400">{movie.release_date || "개봉일 정보 없음"}</p>
    </article>
  );
}

