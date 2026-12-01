import type { Metadata } from "next";
import { MyPage } from "@/views/members/my-page";

// 로그인 확인 전에는 서버에서 페이지 내용을 그리지 않아서 instant navigation 검사에서 제외해요.
export const instant = false;

export const metadata: Metadata = { title: "내 정보 | UMCine" };

export default function Page() {
  return <MyPage />;
}
