"use client";

import Link from "next/link";
import { useState, type SubmitEvent } from "react";
import { useMeQuery } from "../../hooks/use-me-query";
import { useAuthStore } from "../../stores/auth-store";
import { useUpdateMeMutation } from "../../hooks/use-update-me-mutation";
export function ProfileEditPage() {
  const me = useMeQuery();
  // hydration 중에는 Zustand가 초기값(false)을 돌려주므로 서버 HTML과 같은 로딩 화면을 그립니다.
  // (헤더가 먼저 받아 둔 query 캐시 데이터로 바로 그리면 서버 HTML과 달라집니다.)
  const hasHydrated = useAuthStore(state => state.hasHydrated);
  const mutation = useUpdateMeMutation();
  const [draft, setDraft] = useState<string | null>(null);
  const nickname = draft ?? me.data?.nickname ?? "";
  const valid = nickname.trim().length >= 2 && nickname.trim().length <= 12;
  function save(event: SubmitEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!valid || mutation.isPending || !me.data) return;
    mutation.mutate({ nickname: nickname.trim() });
  }
  if (!hasHydrated || me.isLoading) return <main className="account-main">내 정보를 불러오는 중이에요.</main>;
  if (me.isError || !me.data) return <main className="account-main" role="alert">내 정보를 불러오지 못했어요.</main>;
  return <main className="account-main"><h1 className="text-2xl font-bold">내 정보 수정</h1>
    <form onSubmit={save} className="edit-profile"><div className="avatar" aria-label="기본 프로필 이미지">●</div><div>
      <div className="form-field"><label htmlFor="edit-nickname">닉네임</label><div className="input-row"><input id="edit-nickname" value={nickname} disabled={mutation.isPending} onChange={e=>setDraft(e.target.value)} /></div><p className="field-help">2~12자로 입력해 주세요.</p></div>
      <div className="form-field"><label htmlFor="edit-email">이메일</label><div className="input-row"><input id="edit-email" type="email" value={me.data.email} readOnly /></div></div>
      <button className="primary-button" disabled={!valid || mutation.isPending}>{mutation.isPending ? "저장 중" : "저장"}</button>
      <Link className="text-sm text-blue-600" href="/my">내 정보로 돌아가기</Link>
    </div></form>
  </main>;
}
