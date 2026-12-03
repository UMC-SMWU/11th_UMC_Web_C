import { useMutation } from "@tanstack/react-query";
import { useRouter } from "next/navigation";
import { signup } from "../api/members/signup";
import { getAuthErrorMessage } from "../utils/auth/request-error";
export function useSignupMutation() {
  const router = useRouter();
  return useMutation({ mutationFn: signup,
    onSuccess: (response) => { alert(response.message); router.push("/login"); },
    onError: (error) => alert(getAuthErrorMessage(error)),
  });
}
