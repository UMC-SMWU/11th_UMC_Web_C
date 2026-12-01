import { AuthGuard } from "@/components/auth/auth-guard";

// 토큰이 localStorage에 있어서 로그인 확인은 브라우저에서만 할 수 있어요.
// 서버에서는 페이지 내용을 미리 그리지 않으므로 instant navigation 검사에서 제외해요.
export const instant = false;

// (auth)는 주소에 나타나지 않는 Route Group이에요.
// 이 레이아웃 아래 페이지는 로그인한 사용자만 볼 수 있어요.
export default function AuthLayout({ children }: LayoutProps<"/">) {
  return <AuthGuard>{children}</AuthGuard>;
}
