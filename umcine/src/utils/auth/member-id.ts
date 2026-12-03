// 기존 백엔드는 JWT sub에 회원 ID를 담습니다. 권한 검증은 서버가 수행합니다.
export function getMemberId(token: string | null): number | null {
  if (!token) return null;
  try {
    const part = token.split(".")[1];
    const payload = JSON.parse(atob(part.replace(/-/g, "+").replace(/_/g, "/")));
    const id = Number(payload.sub);
    return Number.isSafeInteger(id) && id > 0 ? id : null;
  } catch { return null; }
}
