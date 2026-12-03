import { useAuthStore } from "../stores/auth-store";
import { apiClient } from "./api-client";

export const authApi = apiClient.extend({
  hooks: {
    beforeRequest: [({ request }) => {
      const token = useAuthStore.getState().accessToken;
      if (token) request.headers.set("Authorization", `Bearer ${token}`);
    }],
    afterResponse: [({ request, response }) => {
      const store = useAuthStore.getState();
      // 이전 세션에서 늦게 도착한 응답이 새 로그인 토큰을 지우지 않도록 합니다.
      if (response.status === 401 && request.headers.get("Authorization") === `Bearer ${store.accessToken}`) {
        store.setAccessToken(null);
      }
    }],
  },
});
