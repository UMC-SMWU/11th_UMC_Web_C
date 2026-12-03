import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { addFavorite, deleteFavorite, getFavorites } from "../api/favorites/favorites";
import { useAuthStore } from "../stores/auth-store";
import { getMemberId } from "../utils/auth/member-id";
export function useFavoritesQuery(enabled = true) {
  const token = useAuthStore(state => state.accessToken);
  const memberId = getMemberId(token);
  return useQuery({ queryKey: ["favorites", memberId, "list"], queryFn: getFavorites,
    enabled: !!token && enabled, retry: false });
}
export function useFavoriteMutation(movieId: number) {
  const token = useAuthStore(state => state.accessToken);
  const memberId = getMemberId(token);
  const client = useQueryClient();
  return useMutation({
    mutationFn: async (isFavorite: boolean) => {
      if (isFavorite) await deleteFavorite(movieId);
      else await addFavorite(movieId);
    },
    onSuccess: async (_response, wasFavorite) => {
      client.setQueryData(["favorites", memberId, "status", movieId], { isFavorite: !wasFavorite });
      await client.invalidateQueries({ queryKey: ["favorites", memberId, "list"] });
    },
  });
}
