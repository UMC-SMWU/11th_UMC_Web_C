"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useState, type SubmitEvent } from "react";
import { useAuthStore } from "../../stores/auth-store";
import { useLoginMutation } from "../../hooks/use-login-mutation";
export function LoginPage() {
  const [email, setEmail] = useState(""); const [password, setPassword] = useState("");
  const mutation = useLoginMutation();
  const router = useRouter();
  const token = useAuthStore(state => state.accessToken);
  const hasHydrated = useAuthStore(state => state.hasHydrated);
  // 기존 beforeLoad의 redirect 대신, 토큰을 복원한 뒤 로그인 상태면 홈으로 보냅니다.
  // 로그인 성공 직후에는 mutation의 onSuccess가 이동을 처리하므로 여기서는 건너뜁니다.
  useEffect(() => {
    if (hasHydrated && token && !mutation.isSuccess) router.replace("/");
  }, [hasHydrated, token, mutation.isSuccess, router]);
  const canSubmit = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim()) && password.length > 0;
  function submit(event: SubmitEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!canSubmit || mutation.isPending) return;
    mutation.mutate({ email: email.trim(), password });
  }
  return <main className="auth-main"><form className="auth-form" onSubmit={submit}>
    <h1>로그인</h1>
    <div className="form-field"><label htmlFor="login-email">이메일</label><div className="input-row"><input id="login-email" type="email" required autoComplete="email" placeholder="name@example.com" value={email} onChange={e=>setEmail(e.target.value)} /></div></div>
    <div className="form-field"><label htmlFor="login-password">비밀번호</label><div className="input-row"><input id="login-password" type="password" required autoComplete="current-password" placeholder="비밀번호" value={password} onChange={e=>setPassword(e.target.value)} /></div></div>
    <button className="primary-button" disabled={!canSubmit || mutation.isPending}>{mutation.isPending ? "로그인 중" : "로그인"}</button>
    <p className="auth-bottom">처음이신가요? <Link href="/signup">회원가입</Link></p>
  </form></main>;
}

