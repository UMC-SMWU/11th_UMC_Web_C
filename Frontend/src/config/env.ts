// Next.js에서는 브라우저에서 쓰는 환경 변수에 NEXT_PUBLIC_ 접두사가 필요해요.
// process.env.NEXT_PUBLIC_... 형태로 그대로 적어야 빌드할 때 값이 채워져요.
const tmdbApiBaseUrl = process.env.NEXT_PUBLIC_TMDB_API_BASE_URL;
const tmdbAccessToken = process.env.NEXT_PUBLIC_TMDB_ACCESS_TOKEN;
const apiBaseUrl = process.env.NEXT_PUBLIC_API_BASE_URL;

if (!tmdbApiBaseUrl || !tmdbAccessToken) {
  throw new Error("TMDB 환경 변수가 필요해요.");
}

if (!apiBaseUrl) {
  throw new Error("백엔드 API 환경 변수가 필요해요.");
}

export const env = {
  tmdbApiBaseUrl,
  tmdbAccessToken,
  apiBaseUrl,
};
