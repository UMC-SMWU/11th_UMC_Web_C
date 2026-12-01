import { useAuthStore } from "../stores/auth-store";
import { useIsClient } from "./use-is-client";

// 토큰은 localStorage에 있어서 서버에서는 알 수 없어요.
// 화면에 쓰는 토큰은 hydration이 끝난 뒤에만 읽어 hydration 오류를 막아요.
export function useAccessToken() {
  const accessToken = useAuthStore((state) => state.accessToken);
  const isClient = useIsClient();
  return isClient ? accessToken : null;
}
