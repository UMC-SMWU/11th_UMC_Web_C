import type { Metadata } from "next";
import { Header } from "../components/layout/header";
import { Providers } from "../components/providers/providers";
import "./globals.css";

// 모든 페이지에 공통으로 적용할 기본 메타데이터입니다. 페이지별 값이 있으면 그 값이 우선합니다.
export const metadata: Metadata = {
  title: { default: "UMCine", template: "%s | UMCine" },
  description: "TMDB 데이터로 인기 영화를 둘러보고, 검색하고, 평점과 즐겨찾기를 남기는 UMCine",
  icons: { icon: "/favicon.svg" },
  openGraph: { siteName: "UMCine", type: "website", locale: "ko_KR" },
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="ko">
      <body>
        <Providers>
          <div className="flex min-h-screen flex-col bg-[#f5f6f9] text-[#191b20]">
            <Header />
            {children}
            <footer className="mt-auto border-t border-gray-100 bg-white px-5 py-5">
              <div className="mx-auto flex max-w-7xl items-center justify-end gap-2 text-[10px] text-gray-500">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src="/images/logos/tmdb-logo.svg" alt="TMDB" className="w-6" />
                <p>This product uses the TMDB API but is not endorsed or certified by TMDB.</p>
              </div>
            </footer>
          </div>
        </Providers>
      </body>
    </html>
  );
}
