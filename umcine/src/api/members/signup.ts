import { apiClient } from "../api-client";
export interface SignupRequest { email: string; nickname: string; password: string }
export interface SignupResponse {
  isSuccess: boolean; code: string; message: string;
  result: { memberId: number; email: string; nickname: string } | null;
}
export function signup(body: SignupRequest) {
  // 확인용 비밀번호 등 화면 전용 값은 전송하지 않습니다.
  return apiClient.post("members", { json: { email: body.email.trim(), nickname: body.nickname.trim(), password: body.password } }).json<SignupResponse>();
}
