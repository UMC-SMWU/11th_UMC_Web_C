import { useSyncExternalStore } from "react";

const subscribe = () => () => {};

// 서버 렌더링과 hydration 중에는 false, hydration이 끝난 브라우저에서는 true예요.
// localStorage처럼 서버에 없는 값을 화면에 쓸 때 서버와 첫 화면을 같게 맞춰요.
export function useIsClient() {
  return useSyncExternalStore(
    subscribe,
    () => true,
    () => false,
  );
}
