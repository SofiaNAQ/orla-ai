import { z } from "zod";
import { usuarioDaApi } from "@/lib/acesso";
import { rodarOrla } from "@/lib/orla/agente";
import { AnexoEntrada, paraBlocosAnexo } from "@/lib/orla/anexos";
import { INSTRUCAO_CATALOGAR } from "@/lib/orla/sistema";

export const maxDuration = 300;

const Corpo = z.object({
  anexos: z.array(AnexoEntrada).max(10).default([]),
  links: z.array(z.string().url().max(2000)).max(10).default([]),
  nota: z.string().max(2000).default(""),
});

/** Catalogação rápida: a Orla olha os itens e salva direto na biblioteca. */
export async function POST(request: Request) {
  const sessao = await usuarioDaApi();
  if (!sessao) return Response.json({ erro: "Faça login." }, { status: 401 });
  const { supabase, user } = sessao;

  const corpo = Corpo.safeParse(await request.json().catch(() => null));
  if (!corpo.success) return Response.json({ erro: "Pedido inválido." }, { status: 400 });
  const { anexos, links, nota } = corpo.data;
  if (anexos.length === 0 && links.length === 0) {
    return Response.json({ erro: "Envie pelo menos um arquivo ou link." }, { status: 400 });
  }

  let blocosAnexo;
  try {
    blocosAnexo = paraBlocosAnexo(user.id, anexos);
  } catch {
    return Response.json({ erro: "Anexo inválido." }, { status: 400 });
  }

  const texto = [
    INSTRUCAO_CATALOGAR,
    links.length ? `Links:\n${links.map((l) => `- ${l}`).join("\n")}` : "",
    nota.trim() ? `Observação da pessoa: ${nota.trim()}` : "",
  ]
    .filter(Boolean)
    .join("\n\n");

  try {
    const { salvos, textoFinal } = await rodarOrla({
      supabase,
      userId: user.id,
      historico: [{ role: "user", content: [...blocosAnexo, { type: "text", text: texto }] }],
    });
    return Response.json({ salvos, resposta: textoFinal });
  } catch (erro) {
    console.error("[orla] erro ao catalogar", erro);
    return Response.json({ erro: "A Orla não conseguiu catalogar agora. Tente de novo." }, { status: 500 });
  }
}
