// Next.js는 NEXT_PUBLIC_로 시작하는 변수만 브라우저 번들에 넣습니다.
// 빌드 시 문자열로 치환되도록 process.env.NEXT_PUBLIC_... 형태로 직접 접근합니다.
export const env = {
  apiBaseUrl: (process.env.NEXT_PUBLIC_API_BASE_URL || "http://localhost:8088").replace(/\/+$/, ""),
  tmdbApiBaseUrl: (process.env.NEXT_PUBLIC_TMDB_API_BASE_URL ?? "").replace(/\/+$/, ""),
  tmdbAccessToken: (process.env.NEXT_PUBLIC_TMDB_ACCESS_TOKEN ?? "").trim(),
};

export class TmdbConfigurationError extends Error {}

export function checkTmdbEnv() {
  if (!env.tmdbApiBaseUrl || !env.tmdbAccessToken) {
    throw new TmdbConfigurationError("TMDB 환경 변수가 필요해요. .env.local에 토큰을 입력하고 개발 서버를 다시 시작해 주세요.");
  }
}
