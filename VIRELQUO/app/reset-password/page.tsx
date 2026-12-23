// Сюда ведёт ссылка из письма Supabase о сбросе пароля.
import { AuthForm } from "@/features/auth/AuthForm";

export default function ResetPasswordPage() {
  return <AuthForm mode="new-password" />;
}
