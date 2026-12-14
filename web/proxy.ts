import { createServerClient } from "@supabase/ssr";
import { NextResponse, type NextRequest } from "next/server";

const PUBLICAS = ["/login", "/auth"];

/** Renova a sessão do Supabase e manda para o login quem não entrou. */
export async function proxy(request: NextRequest) {
  const faltando = ["NEXT_PUBLIC_SUPABASE_URL", "NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY", "ANTHROPIC_API_KEY", "ALLOWED_EMAILS"].filter(
    (nome) => !process.env[nome],
  );
  if (faltando.length) {
    const html = `<!doctype html><html lang="pt-BR"><meta charset="utf-8"><title>Orla · configuração pendente</title>
<body style="font-family:system-ui;background:#f5f2ec;color:#191816;max-width:40rem;margin:4rem auto;padding:0 1.5rem;line-height:1.6">
<h1 style="font-family:Georgia,serif;font-weight:400;font-size:2.5rem">Orla está quase no ar</h1>
<p>O app foi publicado, mas ainda faltam estas configurações na Vercel (Settings → Environment Variables):</p>
<ul>${faltando.map((n) => `<li><code>${n}</code></li>`).join("")}</ul>
<p>Depois de cadastrar, faça um novo deploy.</p></body></html>`;
    return new NextResponse(html, { status: 503, headers: { "Content-Type": "text/html; charset=utf-8" } });
  }

  let resposta = NextResponse.next({ request });

  const supabase = createServerClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY!,
    {
      cookies: {
        getAll() {
          return request.cookies.getAll();
        },
        setAll(lista) {
          for (const { name, value } of lista) request.cookies.set(name, value);
          resposta = NextResponse.next({ request });
          for (const { name, value, options } of lista) resposta.cookies.set(name, value, options);
        },
      },
    },
  );

  const { data } = await supabase.auth.getUser();
  const caminho = request.nextUrl.pathname;
  const publica = PUBLICAS.some((p) => caminho === p || caminho.startsWith(p + "/"));

  if (!data.user && !publica) {
    if (caminho.startsWith("/api/")) {
      return NextResponse.json({ erro: "Faça login." }, { status: 401 });
    }
    const url = request.nextUrl.clone();
    url.pathname = "/login";
    url.search = "";
    return NextResponse.redirect(url);
  }

  return resposta;
}

export const config = {
  matcher: ["/((?!_next/static|_next/image|favicon.ico|.*\\.(?:svg|png|jpg|jpeg|gif|webp|ico)$).*)"],
};
