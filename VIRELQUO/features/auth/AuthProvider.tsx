"use client";
// АВТОРИЗАЦИЯ. Два режима:
//  • Supabase (ключи заданы) — настоящие аккаунты, пароли хранит только Supabase;
//  • демо — «вход» по имени и email, пароль нигде не сохраняется и не проверяется.
import { createContext, useContext, useEffect, useState, type ReactNode } from "react";
import { snapshot, switchOwner, update } from "@/hooks/store";
import { supabase } from "@/services/supabase/client";
import { startCloudSync } from "@/services/supabase/sync";

export interface SessionUser { id: string; email: string }
type Result = { error?: string; info?: "confirm-email" | "reset-sent" | "saved" };

interface Auth {
  user: SessionUser | null;
  loading: boolean;
  demo: boolean;
  signIn: (email: string, password: string) => Promise<Result>;
  signUp: (email: string, password: string, name: string) => Promise<Result>;
  signOut: () => Promise<void>;
  resetPassword: (email: string) => Promise<Result>;
  setNewPassword: (password: string) => Promise<Result>;
  getToken: () => Promise<string | undefined>;
}

const Context = createContext<Auth | null>(null);
const DEMO_KEY = "virelquo:demo-user";

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<SessionUser | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!supabase) {
      try {
        setUser(JSON.parse(localStorage.getItem(DEMO_KEY) || "null"));
      } catch { /* повреждённая запись: считаем, что пользователь не вошёл */ }
      setLoading(false);
      return;
    }
    const { data } = supabase.auth.onAuthStateChange((_event, session) => {
      setUser(session?.user ? { id: session.user.id, email: session.user.email ?? "" } : null);
      setLoading(false);
    });
    return () => data.subscription.unsubscribe();
  }, []);

  // При смене пользователя переключаем набор данных и включаем облачную копию
  useEffect(() => {
    if (loading) return;
    switchOwner(user?.id ?? "guest");
    if (!user) return;
    let stop = () => {};
    let cancelled = false;
    startCloudSync(user.id).then((fn) => (cancelled ? fn() : (stop = fn)));
    return () => { cancelled = true; stop(); };
  }, [user?.id, loading]);

  function demoLogin(email: string, name?: string) {
    const next = { id: `demo-${email.toLowerCase()}`, email };
    localStorage.setItem(DEMO_KEY, JSON.stringify(next));
    switchOwner(next.id);
    if (!snapshot().profile.name) {
      const base = email.split("@")[0];
      update((d) => ({ profile: { ...d.profile, name: name || base, nickname: base.replace(/\W/g, "_").slice(0, 20) } }));
    }
    setUser(next);
  }

  const redirect = (path: string) => `${window.location.origin}${path}`;

  const value: Auth = {
    user,
    loading,
    demo: !supabase,
    async signIn(email, password) {
      if (!supabase) { demoLogin(email); return {}; }
      const { error } = await supabase.auth.signInWithPassword({ email, password });
      return { error: error?.message };
    },
    async signUp(email, password, name) {
      if (!supabase) { demoLogin(email, name); return {}; }
      const { data, error } = await supabase.auth.signUp({ email, password, options: { data: { name }, emailRedirectTo: redirect("/profile") } });
      if (error) return { error: error.message };
      return data.session ? {} : { info: "confirm-email" };
    },
    async signOut() {
      if (supabase) await supabase.auth.signOut();
      else {
        localStorage.removeItem(DEMO_KEY);
        setUser(null);
      }
    },
    async resetPassword(email) {
      if (!supabase) return { error: "demo" };
      const { error } = await supabase.auth.resetPasswordForEmail(email, { redirectTo: redirect("/reset-password") });
      return error ? { error: error.message } : { info: "reset-sent" };
    },
    async setNewPassword(password) {
      if (!supabase) return { error: "demo" };
      const { error } = await supabase.auth.updateUser({ password });
      return error ? { error: error.message } : { info: "saved" };
    },
    async getToken() {
      return supabase ? (await supabase.auth.getSession()).data.session?.access_token : undefined;
    },
  };

  return <Context.Provider value={value}>{children}</Context.Provider>;
}

export function useAuth() {
  const value = useContext(Context);
  if (!value) throw new Error("useAuth must be used inside AuthProvider");
  return value;
}
