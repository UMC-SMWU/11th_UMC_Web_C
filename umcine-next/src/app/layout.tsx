import { Suspense } from "react";
import type { Metadata } from "next";
import "./globals.css";
import { Providers } from "./providers";
import { Header } from "../components/layout/header";

export const metadata: Metadata = {
    title: "UMCine",
    description: "영화 목록과 상세 정보를 확인하는 UMCine",
};

export default function RootLayout({
    children,
}: {
    children: React.ReactNode;
}) {
    return (
        <html lang="ko">
            <body>
                <div id="root">
                    <Providers>
                        <Suspense fallback={null}>
                            <Header />
                        </Suspense>
                        {children}
                    </Providers>
                </div>
            </body>
        </html>
    );
}