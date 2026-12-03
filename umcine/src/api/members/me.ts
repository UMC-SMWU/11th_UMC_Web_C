import { authApi } from "../auth-api";
export interface MemberInfo { email: string; nickname: string; createdAt: string }
export interface MeResponse { isSuccess: boolean; code: string; message: string; result: MemberInfo }
export async function getMe() {
  return (await authApi.get("members/me").json<MeResponse>()).result;
}
