export const DEFAULT_FORM = { email: "", nickname: "", password: "", passwordConfirm: "" };
export type SignupForm = typeof DEFAULT_FORM;
export function validateSignup(form: SignupForm) {
  return {
    email: /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email.trim()) && form.email.trim().length <= 254,
    nickname: form.nickname.trim().length >= 2 && form.nickname.trim().length <= 12,
    password: /^(?=.*[a-z])(?=.*[A-Z])(?=.*[0-9])(?=.*[!@#$%^&*])[A-Za-z0-9!@#$%^&*]{8,72}$/.test(form.password),
    passwordConfirm: form.passwordConfirm.length > 0 && form.password === form.passwordConfirm,
  };
}
