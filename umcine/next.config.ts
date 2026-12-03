import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // 예제 프로젝트(create-next-app 기본값)와 같은 설정을 사용합니다.
  cacheComponents: true,
  partialPrefetching: true,
  images: {
    // TMDB 포스터·배경 이미지를 next/image로 최적화합니다.
    remotePatterns: [{ protocol: "https", hostname: "image.tmdb.org", pathname: "/t/p/**" }],
  },
};

export default nextConfig;
