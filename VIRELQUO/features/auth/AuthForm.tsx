"use client";
// Одна форма для входа, регистрации и восстановления пароля.
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState, type FormEvent } from "react";
import { useI18n } from "@/components/providers/LanguageProvider";
import { DemoBadge, PageHeader } from "@/components/ui/Basics";
import { useAuth } from "@/features/auth/AuthProvider";
import { cleanText, isEmail, isStrongPassword } from "@/lib/validation";

export function AuthForm({ mode }: { mode: "login" | "register" | "new-password" }) {
  const { t } = useI18n();
  const auth = useAuth();
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [name, setName] = useState("");
  const [message, setMessage] = useState<{ error?: boolean; text: string } | null>(null);
  const [busy, setBusy] = useState(false);

  const title = { login: t("Вход", "Sign in"), register: t("Регистрация", "Create account"), "new-password": t("Новый пароль", "New password") }[mode];
  const needsPassword = !auth.demo; // в демо пароль не запрашиваем вовсе
  const fail = (text: string) => setMessage({ error: true, text });
  const texts = {
    "confirm-email": t("Мы отправили письмо: подтвердите email по ссылке.", "Check your inbox and confirm your email."),
    "reset-sent": t("Письмо для сброса пароля отправлено.", "Password reset email sent."),
    saved: t("Пароль изменён.", "Password updated."),
  };

  async function submit(event: FormEvent) {
    event.preventDefault();
    if (mode !== "new-password" && !isEmail(email)) return fail(t("Проверьте email.", "Check the email address."));
    if (needsPassword && mode !== "login" && !isStrongPassword(password)) return fail(t("Пароль: минимум 8 символов, буквы и цифры.", "Password: 8+ characters with letters and digits."));
    setBusy(true);
    setMessage(null);
    const result = mode === "login" ? await auth.signIn(email, password)
      : mode === "register" ? await auth.signUp(email, password, cleanText(name, 40))
      : await auth.setNewPassword(password);
    setBusy(false);
    if (result.error) return fail(result.error === "demo" ? t("Доступно после подключения Supabase.", "Available once Supabase is connected.") : result.error);
    if (result.info) return setMessage({ text: texts[result.info] });
    router.push("/profile");
  }

  async function reset() {
    if (!isEmail(email)) return fail(t("Сначала введите email.", "Enter your email first."));
    const result = await auth.resetPassword(email);
    if (result.error) fail(result.error);
    else setMessage({ text: texts["reset-sent"] });
  }

  return (
    <div className="mx-auto max-w-md">
      <PageHeader title={title}>
        {auth.demo && <DemoBadge>{t("Демо-вход: пароль не нужен, аккаунт только в этом браузере", "Demo sign-in: no password, this browser only")}</DemoBadge>}
      </PageHeader>
      <form onSubmit={submit} className="panel space-y-4" noValidate>
        {mode === "register" && <label className="block"><span className="label">{t("Имя", "Name")}</span><input className="input" value={name} onChange={(e) => setName(e.target.value)} autoComplete="name" /></label>}
        {mode !== "new-password" && <label className="block"><span className="label">Email</span><input type="email" className="input" value={email} onChange={(e) => setEmail(e.target.value)} autoComplete="email" /></label>}
        {needsPassword && <label className="block"><span className="label">{t("Пароль", "Password")}</span><input type="password" className="input" value={password} onChange={(e) => setPassword(e.target.value)} autoComplete={mode === "login" ? "current-password" : "new-password"} /></label>}
        {message && <p role={message.error ? "alert" : "status"} className={message.error ? "text-sm text-danger" : "text-sm text-accent"}>{message.text}</p>}
        <button type="submit" className="btn btn-primary w-full" disabled={busy}>{busy ? "…" : title}</button>
        {mode === "login" && (needsPassword
          ? <button type="button" className="text-sm text-accent underline" onClick={reset}>{t("Забыли пароль?", "Forgot password?")}</button>
          : <p className="text-xs text-muted">{t("Восстановление пароля и подтверждение почты заработают после подключения Supabase.", "Password reset and email confirmation work once Supabase is connected.")}</p>)}
        {mode !== "new-password" && (
          <p className="text-sm text-muted">
            <Link href={mode === "login" ? "/register" : "/login"} className="text-accent underline">
              {mode === "login" ? t("Создать аккаунт", "Create an account") : t("Уже есть аккаунт", "I have an account")}
            </Link>
          </p>
        )}
      </form>
    </div>
  );
}
