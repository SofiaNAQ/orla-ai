import { NextResponse, type NextRequest } from "next/server";
import { criarSupabaseServidor } from "@/lib/supabase/server";

/** Destino do link de acesso enviado por e-mail. */
export async function GET(request: NextRequest) {
  const codigo = request.nextUrl.searchParams.get("code");
  const base = request.nextUrl.clone();
  base.search = "";

  if (codigo) {
    const supabase = await criarSupabaseServidor();
    const { error } = await supabase.auth.exchangeCodeForSession(codigo);
    if (!error) {
      base.pathname = "/";
      return NextResponse.redirect(base);
    }
  }
  base.pathname = "/login";
  base.searchParams.set("erro", "link-invalido");
  return NextResponse.redirect(base);
}
