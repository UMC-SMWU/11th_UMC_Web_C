import { authApi } from "../auth-api";
export interface Rating {
  ratingId: number; movieId: number; score: number; comment: string | null;
  createdAt: string; updatedAt: string;
}
export interface RatingInput { score: number; comment: string }
interface RatingResponse { result: Rating }
export async function getRatings(memberId: number) {
  return authApi.get(`members/${memberId}/ratings`).json<Rating[]>();
}
export function createRating(body: RatingInput & { movieId: number }) {
  return authApi.post("ratings", { json: body }).json<RatingResponse>();
}
export function updateRating(ratingId: number, body: RatingInput) {
  return authApi.patch(`ratings/${ratingId}`, { json: body }).json<RatingResponse>();
}
export function deleteRating(ratingId: number) {
  return authApi.delete(`ratings/${ratingId}`).json();
}
