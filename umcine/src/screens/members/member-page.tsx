"use client";

import { useState } from "react";
import type { FormEvent } from "react";

type Rating = {
  ratingId: number; movieId: number; score: number; comment: string | null;
  createdAt: string; updatedAt: string;
};
const API_URL = process.env.NEXT_PUBLIC_MEMBER_API_BASE_URL || "http://localhost:8080";

async function request<T>(path: string): Promise<T> {
  const response = await fetch(`${API_URL}${path}`);
  if (!response.ok) {
    if (response.status === 400) throw new Error("입력 형식을 확인해 주세요. 닉네임은 2~12자, 이메일은 이메일 형식이어야 합니다.");
    if (response.status === 404) throw new Error("존재하지 않는 회원입니다.");
    throw new Error(`요청에 실패했어요. (${response.status})`);
  }
  return response.json() as Promise<T>;
}

function AvailabilityForm({ kind, label, initialValue }: { kind: "nickname" | "email"; label: string; initialValue: string }) {
  const [value, setValue] = useState(initialValue);
  const [message, setMessage] = useState("");
  const [loading, setLoading] = useState(false);
  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault(); setLoading(true); setMessage("");
    try {
      const data = await request<{ available: boolean }>(`/members/${kind}/${encodeURIComponent(value)}`);
      setMessage(data.available ? `사용 가능한 ${label}입니다.` : `이미 사용 중인 ${label}입니다.`);
    } catch (error) {
      setMessage(error instanceof Error ? error.message : "서버에 연결하지 못했어요.");
    } finally { setLoading(false); }
  }
  return <form onSubmit={submit} className="rounded-xl border border-gray-200 bg-white p-5">
    <h2 className="mb-4 text-lg font-bold">{label} 중복 확인</h2>
    <label className="mb-2 block text-sm" htmlFor={kind}>{label}</label>
    <div className="flex gap-2">
      <input id={kind} required disabled={loading} value={value} onChange={e => { setValue(e.target.value); setMessage(""); }} className="min-w-0 flex-1 rounded-md border border-gray-300 px-3 py-2" />
      <button disabled={loading} className="shrink-0 rounded-md bg-blue-600 px-4 py-2 text-sm text-white disabled:opacity-50">{loading ? "확인 중" : "중복 확인"}</button>
    </div>
    <p aria-live="polite" className="mt-3 min-h-6 text-sm text-blue-700">{message}</p>
  </form>;
}

export function MemberPage() {
  const [memberId, setMemberId] = useState("1");
  const [ratings, setRatings] = useState<Rating[]>([]);
  const [status, setStatus] = useState("조회할 회원 번호를 입력해 주세요.");
  const [loading, setLoading] = useState(false);
  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault(); setLoading(true); setRatings([]);
    setStatus("평점을 불러오는 중이에요.");
    try {
      const data = await request<Rating[]>(`/members/${encodeURIComponent(memberId)}/ratings`);
      setRatings(data); setStatus(data.length ? `회원 ${memberId} · 평점 ${data.length}개 (최신순)` : "아직 작성한 평점이 없어요.");
    } catch(error) {
      setStatus(error instanceof Error ? error.message : "서버에 연결하지 못했어요.");
    } finally { setLoading(false); }
  }
  return <main className="mx-auto w-full max-w-5xl flex-1 px-5 py-8">
    <h1 className="text-2xl font-bold">회원 정보와 평점</h1>
    <p className="mt-2 mb-6 text-sm text-gray-500">닉네임·이메일 사용 가능 여부와 회원이 남긴 평점을 확인하세요.</p>
    <div className="grid gap-4 md:grid-cols-2">
      <AvailabilityForm kind="nickname" label="닉네임" initialValue="수현" />
      <AvailabilityForm kind="email" label="이메일" initialValue="noco@umc.com" />
    </div>
    <section className="mt-5 rounded-xl border border-gray-200 bg-white p-5">
      <h2 className="mb-4 text-lg font-bold">회원별 평점</h2>
      <form onSubmit={submit} className="flex flex-wrap items-center gap-3">
        <label htmlFor="memberId" className="text-sm">회원 번호</label>
        <input id="memberId" type="number" min="1" required disabled={loading} value={memberId} onChange={e=>{setMemberId(e.target.value);setRatings([]);setStatus("조회 버튼을 눌러 주세요.");}} className="w-24 rounded-md border border-gray-300 px-3 py-2" />
        <button disabled={loading} className="rounded-md bg-gray-900 px-4 py-2 text-sm text-white disabled:opacity-50">{loading ? "조회 중" : "평점 조회"}</button>
      </form>
      <p aria-live="polite" className="my-4 text-sm text-gray-500">{status}</p>
      <ul className="divide-y divide-gray-100">
        {ratings.map(rating=><li key={rating.ratingId} className="py-4">
          <div className="flex items-center justify-between gap-3"><h3 className="font-semibold">영화 #{rating.movieId}</h3><span className="text-amber-600">{"★".repeat(rating.score)} <span className="text-sm">{rating.score}/5</span></span></div>
          <p className="mt-2">{rating.comment || "작성한 코멘트가 없어요."}</p>
          <p className="mt-2 text-xs text-gray-400">평점 #{rating.ratingId} · {rating.createdAt.replace("T", " ")}</p>
        </li>)}
      </ul>
    </section>
  </main>;
}
