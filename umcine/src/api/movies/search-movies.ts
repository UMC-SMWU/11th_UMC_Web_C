import { tmdbClient } from "../tmdb-client";
import { checkTmdbEnv } from "../../config/env";
import type { TmdbMovieListResponse } from "./models";

export interface SearchMoviesRequest { query: string; page?: number }
export type SearchMoviesResponse = TmdbMovieListResponse;
export async function searchMovies({ query, page = 1 }: SearchMoviesRequest) {
  checkTmdbEnv();
  return tmdbClient.get("search/movie", {
    searchParams: { query, language: "ko-KR", include_adult: false, page },
  }).json<SearchMoviesResponse>();
}
