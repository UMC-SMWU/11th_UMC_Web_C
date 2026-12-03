import ky from "ky";
import { env } from "../config/env";
// 회원 서버와 TMDB 클라이언트를 분리합니다. 회원가입은 자동 재시도하지 않습니다.
export const apiClient = ky.create({ baseUrl: env.apiBaseUrl + "/", retry: 0, timeout: 10000 });
