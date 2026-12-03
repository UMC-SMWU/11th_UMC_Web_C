import { isHTTPError } from "ky";
import { TmdbConfigurationError } from "../../config/env";

export function getMovieRequestErrorMessage(error: unknown) {
  if (error instanceof TmdbConfigurationError) return error.message;
  if (isHTTPError(error)) {
    if (error.response.status === 401) return "TMDB 인증에 실패했어요. 토큰을 확인해 주세요.";
    if (error.response.status === 429) return "요청이 많아요. 잠시 후 다시 시도해 주세요.";
  }
  return "영화 데이터를 불러오지 못했어요. 연결 상태를 확인해 주세요.";
}
