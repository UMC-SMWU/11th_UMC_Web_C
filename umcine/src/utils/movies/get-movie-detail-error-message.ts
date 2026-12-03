import { isHTTPError } from "ky";
import { getMovieRequestErrorMessage } from "./get-movie-request-error-message";

export function getMovieDetailErrorMessage(error: unknown) {
  if (isHTTPError(error) && error.response.status === 404) return "영화를 찾을 수 없어요.";
  return getMovieRequestErrorMessage(error);
}
