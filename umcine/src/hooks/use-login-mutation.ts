import { useMutation, useQueryClient } from "@tanstack/react-query";
import { useRouter } from "next/navigation";
import { login } from "../api/auth/login";
import { useAuthStore } from "../stores/auth-store";
export function useLoginMutation() {
  const client = useQueryClient();
  const router = useRouter();
  return useMutation({ mutationFn: login,
    onSuccess: (response) => {
      client.removeQueries({ queryKey: ["members", "me"] });
      client.removeQueries({ queryKey: ["favorites"] });
      client.removeQueries({ queryKey: ["ratings"] });
      useAuthStore.getState().setAccessToken(response.result.accessToken);
      alert("로그인에 성공했어요.");
      void client.invalidateQueries({ queryKey: ["members", "me"] });
      router.push("/");
    },
    onError: () => alert("로그인에 실패했어요. 다시 시도해 주세요."),
  });
}
