import { redirect } from "next/navigation";
import type { User } from "@supabase/supabase-js";
import { criarSupabaseServidor } from "@/lib/supabase/server";
import { env } from "@/lib/env";

export function emailPermitido(email: string | undefined | null): boolean {
  if (!email) return false;
  return env.emailsPermitidos().includes(email.toLowerCase());
}

/** Para páginas: devolve o usuário ou redireciona para o login. */
export async function exigirUsuario() {
  const supabase = await criarSupabaseServidor();
  const { data } = await supabase.auth.getUser();
  const user = data.user;
  if (!user) redirect("/login");
  if (!emailPermitido(user.email)) {
    await supabase.auth.signOut();
    redirect("/login?erro=sem-acesso");
  }
  return { supabase, user };
}

/** Para rotas de API: devolve o usuário ou null (a rota responde 401). */
export async function usuarioDaApi(): Promise<{
  supabase: Awaited<ReturnType<typeof criarSupabaseServidor>>;
  user: User;
} | null> {
  const supabase = await criarSupabaseServidor();
  const { data } = await supabase.auth.getUser();
  if (!data.user || !emailPermitido(data.user.email)) return null;
  return { supabase, user: data.user };
}
