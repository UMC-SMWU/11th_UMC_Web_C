import type { TmdbMovieListItem } from "../../api/movies/models";
import { MovieCard } from "./movie-card";

export function MovieGrid({ movies }: { movies: TmdbMovieListItem[] }) {
  return (
    <div className="grid grid-cols-1 gap-x-5 gap-y-7 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-5">
      {/* 첫 줄(최대 5장)은 화면에 바로 보이므로 지연 로딩하지 않습니다. */}
      {movies.map((movie, index) => <MovieCard key={movie.id} movie={movie} priority={index < 5} />)}
    </div>
  );
}
