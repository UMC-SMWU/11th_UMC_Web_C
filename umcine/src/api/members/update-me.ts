import { authApi } from "../auth-api";
import type { MeResponse } from "./me";
export function updateMe(body: { nickname: string }) {
  return authApi.patch("members/me", { json: body }).json<MeResponse>();
}
