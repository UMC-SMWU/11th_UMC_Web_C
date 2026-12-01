import type { Metadata } from "next";
import { Suspense } from "react";
import { Footer } from "@/components/layout/footer";
import { Header, HeaderFallback } from "@/components/layout/header";
import { Providers } from "./providers";
import "./globals.css";

export const metadata: Metadata = {
  title: "UMCine",
  description: "TMDB 영화 정보를 보고 즐겨찾기와 평점을 남기는 UMCine예요.",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="ko">
      <body className="flex min-h-screen flex-col">
        <Providers>
          {/* 헤더는 현재 주소(usePathname)를 읽어서 Suspense 안에 둬요. */}
          <Suspense fallback={<HeaderFallback />}>
            <Header />
          </Suspense>
          <div className="flex-1">{children}</div>
          <Footer />
        </Providers>
      </body>
    </html>
  );
}
