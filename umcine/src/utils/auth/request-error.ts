import { HTTPError } from "ky";
export function getAuthErrorMessage(error: unknown): string {
  if (error instanceof HTTPError) {
    const data = error.data as { message?: unknown } | undefined;
    if (typeof data?.message === "string") return data.message;
    return `요청에 실패했어요. (HTTP ${error.response.status})`;
  }
  return "서버에 연결하지 못했어요. 서버 실행 상태와 주소를 확인하고 다시 시도해 주세요.";
}
