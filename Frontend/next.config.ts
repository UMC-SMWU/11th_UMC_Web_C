import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  /* config options here */
  cacheComponents: true,
  partialPrefetching: true,
  turbopack: {
    rules: {
      "*.css": {
        loaders: ["@tailwindcss/turbopack"],
        as: "*.css",
      },
    },
  },
  // 배포 환경: /api 요청을 백엔드(EC2)로 대신 전달
  // https 페이지에서 http API 직접 호출 시 혼합 콘텐츠로 차단되기 때문
  async rewrites() {
    const backendUrl = process.env.BACKEND_URL;
    if (!backendUrl) return []; // 로컬: 값 없음 → 중계 미사용
    return [{ source: "/api/:path*", destination: `${backendUrl}/:path*` }];
  },
};

export default nextConfig;
