import { tmdbClient } from "../tmdb-client";
import { checkTmdbEnv } from "../../config/env";
import type { TmdbMovieDetail } from "./models";

export type GetMovieDetailResponse = TmdbMovieDetail;
export async function getMovieDetail(movieId: number) {
  checkTmdbEnv();
  return tmdbClient.get("movie/" + movieId, {
    searchParams: { language: "ko-KR" },
  }).json<GetMovieDetailResponse>();
}
