"use client";

import { useQuery } from "@tanstack/react-query";
import { useRouter } from "next/navigation";
import { getFavoriteStatus } from "../api/favorites/favorites";
import { useFavoriteMutation, useFavoritesQuery } from "../hooks/use-favorites";
import { useAuthStore } from "../stores/auth-store";
import { getMemberId } from "../utils/auth/member-id";
import { getAuthErrorMessage } from "../utils/auth/request-error";
import { cn } from "../utils/cn";

interface BookmarkButtonProps {
  movieId: number;
  movieTitle?: string;
  iconOnly?: boolean;
  className?: string;
}

export function BookmarkButton({ movieId, movieTitle = "", iconOnly = false, className }: BookmarkButtonProps) {
  const token = useAuthStore(state => state.accessToken);
  const memberId = getMemberId(token);
  const router = useRouter();
  // 목록 카드들은 한 목록 query를 공유하고 상세 화면에서는 단건 여부를 조회합니다.
  const list = useFavoritesQuery(iconOnly);
  const status = useQuery({ queryKey: ["favorites", memberId, "status", movieId],
    queryFn: () => getFavoriteStatus(movieId), enabled: !!token && !iconOnly, retry: false });
  const query = iconOnly ? list : status;
  const isBookmarked = !!token && (iconOnly
    ? !!list.data?.some(item => item.movieId === movieId) : !!status.data?.isFavorite);
  const mutation = useFavoriteMutation(movieId);
  const label = isBookmarked ? "북마크 해제" : "북마크 추가";
  function toggleBookmark() {
    if (!token) { router.push("/login"); return; }
    if (mutation.isPending || query.isLoading) return;
    if (query.isError) { alert(getAuthErrorMessage(query.error)); return; }
    mutation.mutate(isBookmarked, { onError: error => alert(getAuthErrorMessage(error)) });
  }

  return (
    <button type="button" onClick={toggleBookmark} disabled={mutation.isPending || (!!token && query.isLoading)}
      aria-label={movieTitle ? movieTitle + " " + label : label}
      aria-pressed={isBookmarked}
      className={cn(
        "flex items-center justify-center gap-2 rounded-md text-sm text-white",
        iconOnly ? "p-1.5" : "px-4 py-2",
        isBookmarked ? "bg-blue-600" : "bg-gray-700",
        className,
      )}>
      <img src={isBookmarked ? "/icons/bookmark.svg" : "/icons/bookmark-outline.svg"} alt="" className="h-5 w-5 brightness-0 invert" />
      {!iconOnly && (mutation.isPending ? "처리 중" : label)}
    </button>
  );
}
