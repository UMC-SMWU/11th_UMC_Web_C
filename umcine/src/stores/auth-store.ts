import { create } from "zustand";
import { createJSONStorage, persist } from "zustand/middleware";

interface AuthStore {
  accessToken: string | null;
  // localStorage에서 토큰을 읽어 왔는지 여부. 서버 렌더링과 첫 클라이언트 렌더링에서는 false입니다.
  hasHydrated: boolean;
  setAccessToken: (accessToken: string | null) => void;
}
export const useAuthStore = create<AuthStore>()(persist((set) => ({
  accessToken: null,
  hasHydrated: false,
  setAccessToken: (accessToken) => set({ accessToken }),
}), {
  name: "umcine-auth-store",
  // 서버에는 localStorage가 없으므로 브라우저에서만 storage를 사용합니다.
  storage: createJSONStorage(() => localStorage),
  partialize: (state) => ({ accessToken: state.accessToken }),
  // 자동 복원을 끄고 Providers의 useEffect에서 rehydrate()를 호출합니다.
  // 서버 HTML(비로그인)과 첫 클라이언트 렌더링 결과를 맞춰 hydration 오류를 막습니다.
  skipHydration: true,
  onRehydrateStorage: () => () => useAuthStore.setState({ hasHydrated: true }),
}));
