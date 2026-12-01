import { getMemberIdFromToken } from "../utils/get-member-id-from-token";
import { useAccessToken } from "./use-access-token";

// 로그인하지 않았거나 토큰을 읽을 수 없으면 null을 돌려줘요.
export function useCurrentMemberId() {
  const accessToken = useAccessToken();
  return getMemberIdFromToken(accessToken);
}
