import { apiClient } from "../api-client";
export function checkNicknameDuplicate(value: string) {
  return apiClient.get(`members/nickname/${encodeURIComponent(value.trim())}`).json<{ available: boolean }>();
}
