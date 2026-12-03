import { apiClient } from "../api-client";
export function checkEmailDuplicate(value: string) {
  return apiClient.get(`members/email/${encodeURIComponent(value.trim())}`).json<{ available: boolean }>();
}
