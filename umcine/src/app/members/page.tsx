import type { Metadata } from "next";
import { MemberPage } from "../../screens/members/member-page";

export const metadata: Metadata = { title: "회원 정보와 평점" };

export default function Page() {
  return <MemberPage />;
}
