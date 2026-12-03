"use client";

import { useState, type SubmitEvent } from "react";
import Link from "next/link";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { createRating, deleteRating, getRatings, updateRating } from "../../api/ratings/ratings";
import { useAuthStore } from "../../stores/auth-store";
import { getMemberId } from "../../utils/auth/member-id";
import { getAuthErrorMessage } from "../../utils/auth/request-error";
import { cn } from "../../utils/cn";

export function MovieRating({ movieId }: { movieId: number }) {
  const token = useAuthStore(state => state.accessToken);
  const memberId = getMemberId(token);
  const client = useQueryClient();
  const queryKey = ["ratings", memberId];
  const query = useQuery({ queryKey, queryFn: () => getRatings(memberId!), enabled: !!memberId, retry: false });
  const saved = query.data?.find(item => item.movieId === movieId);
  const [draft, setDraft] = useState<{ score: number; comment: string } | null>(null);
  const score = draft?.score ?? saved?.score ?? 0;
  const comment = draft?.comment ?? saved?.comment ?? "";
  const mutation = useMutation({
    mutationFn: (action: "save" | "delete") => action === "delete"
      ? deleteRating(saved!.ratingId)
      : saved ? updateRating(saved.ratingId, { score, comment: comment.trim() })
        : createRating({ movieId, score, comment: comment.trim() }),
    onSuccess: async () => {
      await client.invalidateQueries({ queryKey });
      setDraft(null);
    },
  });
  function submit(event: SubmitEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!memberId || score < 1 || mutation.isPending || !query.isSuccess) return;
    mutation.mutate("save");
  }
  if (!token) return <p className="mt-4 text-sm"><Link href="/login">로그인 후 평점을 남겨 주세요.</Link></p>;
  if (!memberId) return <p role="alert">회원 정보를 확인할 수 없어요. 다시 로그인해 주세요.</p>;
  if (query.isLoading) return <p>평점을 불러오는 중이에요.</p>;
  if (query.isError) return <p role="alert">{getAuthErrorMessage(query.error)}</p>;
  return <>
    <form onSubmit={submit}>
      <div className="my-3 flex gap-2" role="group" aria-label="별점 선택">
        {[1,2,3,4,5].map(value => <button key={value} type="button" disabled={mutation.isPending}
          aria-label={value + "점"} aria-pressed={score === value}
          onClick={() => { setDraft({ score: value, comment }); mutation.reset(); }}
          className={cn("h-8 w-8 rounded border border-gray-200 bg-white text-xl", value <= score ? "text-yellow-500" : "text-gray-400")}>★</button>)}
      </div>
      <textarea aria-label="영화 한 줄 감상" maxLength={500} value={comment} disabled={mutation.isPending}
        placeholder="영화를 보고 느낀 점을 남겨보세요."
        onChange={event => { setDraft({ score, comment: event.target.value }); mutation.reset(); }}
        className="h-24 w-full resize-none rounded-md border border-gray-200 bg-white p-3 text-xs" />
      <button disabled={score < 1 || mutation.isPending} className="mt-2 w-full rounded-md bg-[#191b20] py-2 text-sm text-white">{mutation.isPending ? "처리 중" : saved ? "평점 수정" : "평점 저장"}</button>
      {saved && <button type="button" disabled={mutation.isPending} onClick={() => mutation.mutate("delete")} className="mt-2 text-sm text-gray-500">평점 삭제</button>}
    </form>
    {mutation.isError && <p role="alert" className="field-error">{getAuthErrorMessage(mutation.error)}</p>}
    {mutation.isSuccess && <p role="status" className="field-help">평점 변경을 반영했어요.</p>}
    {saved && <p className="mt-2 text-xs text-gray-500">저장한 평점: {saved.score}점{saved.comment && " · " + saved.comment}</p>}
  </>;
}
