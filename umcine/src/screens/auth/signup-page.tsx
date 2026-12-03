"use client";

import Link from "next/link";
import { useRef, useState, type SubmitEvent } from "react";
import { checkEmailDuplicate } from "../../api/members/check-email-duplicate";
import { checkNicknameDuplicate } from "../../api/members/check-nickname-duplicate";
import { useSignupMutation } from "../../hooks/use-signup-mutation";
import { DEFAULT_FORM, validateSignup, type SignupForm } from "../../utils/auth/signup-validation";
import { getAuthErrorMessage } from "../../utils/auth/request-error";

type CheckKey = "email" | "nickname";
const EMPTY_CHECK = { isChecking: false, isAvailable: false, message: "" };
const labels = { email: "이메일", nickname: "닉네임", password: "비밀번호", passwordConfirm: "비밀번호 확인" };
const errors = { email: "올바른 이메일 형식으로 입력해 주세요.", nickname: "닉네임은 2~12자로 입력해 주세요.", password: "영문 대소문자, 숫자, 특수문자(!@#$%^&*)를 모두 포함한 8~72자로 입력해 주세요.", passwordConfirm: "비밀번호가 일치하지 않아요." };

export function SignupPage() {
  const [form, setForm] = useState(DEFAULT_FORM);
  const [checks, setChecks] = useState({ email: EMPTY_CHECK, nickname: EMPTY_CHECK });
  const signupMutation = useSignupMutation();
  const busy = useRef({ email: false, nickname: false });
  const valid = validateSignup(form);
  const canSubmit = Object.values(valid).every(Boolean) && checks.email.isAvailable && checks.nickname.isAvailable;

  function handleChangeField(key: keyof SignupForm, value: string) {
    if (signupMutation.isPending || ((key === "email" || key === "nickname") && busy.current[key])) return;
    setForm(previous => ({ ...previous, [key]: value }));
    if (key === "email" || key === "nickname") setChecks(previous => ({ ...previous, [key]: EMPTY_CHECK }));
    signupMutation.reset();
  }
  async function handleCheckDuplicate(key: CheckKey) {
    if (!valid[key] || busy.current[key] || signupMutation.isPending) return;
    busy.current[key] = true;
    setChecks(previous => ({ ...previous, [key]: { ...EMPTY_CHECK, isChecking: true } }));
    try {
      const response = key === "email" ? await checkEmailDuplicate(form.email) : await checkNicknameDuplicate(form.nickname);
      setChecks(previous => ({ ...previous, [key]: { isChecking: false, isAvailable: response.available,
        message: response.available ? `사용할 수 있는 ${labels[key]}이에요.` : `이미 사용 중인 ${labels[key]}이에요.` } }));
    } catch (error) {
      setChecks(previous => ({ ...previous, [key]: { ...EMPTY_CHECK, message: getAuthErrorMessage(error) } }));
    } finally { busy.current[key] = false; }
  }
  function handleSubmit(event: SubmitEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!canSubmit || signupMutation.isPending) return;
    signupMutation.mutate({ email: form.email.trim(), nickname: form.nickname.trim(), password: form.password });
  }
  return <main className="auth-main"><form onSubmit={handleSubmit} noValidate className="auth-form">
    <h1>회원가입</h1>
    {(Object.keys(DEFAULT_FORM) as (keyof SignupForm)[]).map(key => {
      const duplicateKey = key === "email" || key === "nickname" ? key : null;
      const invalid = form[key].length > 0 && !valid[key];
      return <div className="form-field" key={key}>
        <label htmlFor={key}>{labels[key]}</label>
        <div className="input-row"><input id={key} type={key.startsWith("password") ? "password" : key === "email" ? "email" : "text"}
          autoComplete={key.startsWith("password") ? "new-password" : key === "email" ? "email" : "nickname"}
          value={form[key]} placeholder={key === "email" ? "name@example.com" : labels[key]}
          disabled={signupMutation.isPending || (duplicateKey !== null && checks[duplicateKey].isChecking)}
          aria-invalid={invalid} aria-describedby={key + "-help"}
          onChange={event => handleChangeField(key, event.target.value)} />
          {duplicateKey && <button type="button" aria-label={labels[key] + " 중복 확인"}
            disabled={!valid[key] || checks[duplicateKey].isChecking || signupMutation.isPending}
            onClick={() => handleCheckDuplicate(duplicateKey)}>{checks[duplicateKey].isChecking ? "확인 중" : "중복 확인"}</button>}
        </div>
        <p id={key + "-help"} className={invalid ? "field-error" : "field-help"} aria-live="polite">
          {invalid ? errors[key] : duplicateKey ? checks[duplicateKey].message : key === "password" ? "영문 대소문자·숫자·특수문자 포함 8~72자" : ""}
        </p>
      </div>;
    })}
    <button className="primary-button" disabled={!canSubmit || signupMutation.isPending}>{signupMutation.isPending ? "가입 중" : "가입하기"}</button>
    <p className="auth-bottom">이미 계정이 있나요? <Link href="/login">로그인</Link></p>
  </form></main>;
}

