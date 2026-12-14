"use server";

import { headers } from "next/headers";
import { redirect } from "next/navigation";
import { emailPermitido } from "@/lib/acesso";
import { criarSupabaseServidor } from "@/lib/supabase/server";

export type EstadoLogin = { mensagem?: string; erro?: string };

export async function enviarLink(_: EstadoLogin, form: FormData): Promise<EstadoLogin> {
  const email = String(form.get("email") ?? "").trim().toLowerCase();
  if (!email.includes("@")) return { erro: "Digite um e-mail válido." };

  // Mesma resposta para e-mails sem acesso, para não revelar quem usa o app.
  const resposta = { mensagem: `Se ${email} tiver acesso, um link de entrada chega em instantes. Confira o e-mail.` };
  if (!emailPermitido(email)) return resposta;

  const h = await headers();
  const origem = h.get("origin") ?? `https://${h.get("host")}`;
  const supabase = await criarSupabaseServidor();
  const { error } = await supabase.auth.signInWithOtp({
    email,
    options: { emailRedirectTo: `${origem}/auth/callback`, shouldCreateUser: true },
  });
  if (error) {
    console.error("[orla] erro ao enviar link", error);
    return { erro: "Não foi possível enviar o link agora. Tente de novo em um minuto." };
  }
  return resposta;
}

export async function sair() {
  const supabase = await criarSupabaseServidor();
  await supabase.auth.signOut();
  redirect("/login");
}
