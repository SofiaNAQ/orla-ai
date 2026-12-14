import { z } from "zod";
import { usuarioDaApi } from "@/lib/acesso";
import { rodarOrla, type EventoOrla } from "@/lib/orla/agente";
import { AnexoEntrada, paraBlocosAnexo } from "@/lib/orla/anexos";
import type { MensagemGuardada } from "@/lib/orla/mensagens";

export const maxDuration = 300;

const Corpo = z.object({
  conversaId: z.string().uuid().nullish(),
  texto: z.string().max(50000),
  anexos: z.array(AnexoEntrada).max(20).default([]),
});

type EventoResposta = EventoOrla | { tipo: "conversa"; id: string } | { tipo: "fim" } | { tipo: "erro"; mensagem: string };

export async function POST(request: Request) {
  const sessao = await usuarioDaApi();
  if (!sessao) return Response.json({ erro: "Faça login." }, { status: 401 });
  const { supabase, user } = sessao;

  const corpo = Corpo.safeParse(await request.json().catch(() => null));
  if (!corpo.success) return Response.json({ erro: "Pedido inválido." }, { status: 400 });
  const { conversaId, texto, anexos } = corpo.data;
  if (!texto.trim() && anexos.length === 0) return Response.json({ erro: "Mensagem vazia." }, { status: 400 });

  let historico: MensagemGuardada[] = [];
  let id = conversaId ?? null;
  if (id) {
    const { data } = await supabase.from("conversas").select("mensagens").eq("id", id).maybeSingle();
    if (!data) return Response.json({ erro: "Conversa não encontrada." }, { status: 404 });
    historico = data.mensagens as MensagemGuardada[];
  } else {
    const titulo = (texto.trim() || anexos[0]?.nome || "Nova conversa").replace(/\s+/g, " ").slice(0, 80);
    const { data, error } = await supabase
      .from("conversas")
      .insert({ user_id: user.id, titulo })
      .select("id")
      .single();
    if (error) return Response.json({ erro: "Não foi possível criar a conversa." }, { status: 500 });
    id = data.id as string;
  }

  let mensagemDaPessoa: MensagemGuardada;
  try {
    mensagemDaPessoa = {
      role: "user",
      content: [...paraBlocosAnexo(user.id, anexos), ...(texto.trim() ? [{ type: "text" as const, text: texto }] : [])],
    };
  } catch {
    return Response.json({ erro: "Anexo inválido." }, { status: 400 });
  }
  const conversaAtual = [...historico, mensagemDaPessoa];

  const codificador = new TextEncoder();
  const corpoStream = new ReadableStream<Uint8Array>({
    async start(controller) {
      const enviar = (e: EventoResposta) => controller.enqueue(codificador.encode(JSON.stringify(e) + "\n"));
      enviar({ tipo: "conversa", id: id! });
      let guardar = conversaAtual;
      try {
        const { novas } = await rodarOrla({ supabase, userId: user.id, historico: conversaAtual, aoEvento: enviar });
        guardar = [...conversaAtual, ...novas];
        enviar({ tipo: "fim" });
      } catch (erro) {
        console.error("[orla] erro no chat", erro);
        enviar({ tipo: "erro", mensagem: "Algo deu errado ao falar com a Orla. Tente de novo em instantes." });
      } finally {
        await supabase.from("conversas").update({ mensagens: guardar }).eq("id", id!);
        controller.close();
      }
    },
  });

  return new Response(corpoStream, {
    headers: { "Content-Type": "application/x-ndjson; charset=utf-8", "Cache-Control": "no-store" },
  });
}
