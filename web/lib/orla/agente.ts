import Anthropic from "@anthropic-ai/sdk";
import type { SupabaseClient } from "@supabase/supabase-js";
import { FERRAMENTAS, ROTULOS_FERRAMENTAS, executarFerramenta, type ContextoFerramentas } from "./ferramentas";
import { montarMensagens, type MensagemGuardada } from "./mensagens";
import { SISTEMA_ORLA } from "./sistema";

export const MODELO = "claude-opus-5-5";
const MAX_VOLTAS = 16;
const MAX_RETOMADAS = 5;

export type EventoOrla =
  | { tipo: "texto"; delta: string }
  | { tipo: "ferramenta"; nome: string; rotulo: string }
  | { tipo: "aviso"; mensagem: string };

const cliente = new Anthropic();

type Opcoes = {
  supabase: SupabaseClient;
  userId: string;
  /** Conversa até agora, já incluindo a nova mensagem da pessoa. */
  historico: MensagemGuardada[];
  aoEvento?: (e: EventoOrla) => void;
};

/**
 * Roda a Orla até ela terminar a resposta: chama a API, executa as
 * ferramentas pedidas e repete. Devolve as mensagens novas (respostas e
 * resultados de ferramentas) para guardar na conversa.
 */
export async function rodarOrla({ supabase, userId, historico, aoEvento = () => {} }: Opcoes) {
  const ctx: ContextoFerramentas = { supabase, userId, salvos: [], cacheArquivos: new Map() };
  const novas: MensagemGuardada[] = [];
  let container: string | undefined;
  let retomadas = 0;
  let falhasSeguidas = 0;
  let textoFinal = "";

  for (let volta = 0; volta < MAX_VOLTAS; volta++) {
    const mensagens = await montarMensagens(supabase, [...historico, ...novas], ctx.cacheArquivos);

    const stream = cliente.beta.messages.stream({
      model: MODELO,
      max_tokens: 32000,
      // Se o modelo principal recusar por engano, a API tenta outro modelo na mesma chamada.
      betas: ["server-side-fallback-2026-07-01"],
      fallbacks: "default",
      thinking: { type: "adaptive" },
      output_config: { effort: "medium" },
      cache_control: { type: "ephemeral" },
      system: [{ type: "text", text: SISTEMA_ORLA, cache_control: { type: "ephemeral" } }],
      tools: FERRAMENTAS,
      messages: mensagens,
      ...(container ? { container } : {}),
    });

    let textoDaVolta = "";
    stream.on("text", (delta) => {
      textoDaVolta += delta;
      aoEvento({ tipo: "texto", delta });
    });
    stream.on("streamEvent", (evento) => {
      if (evento.type === "content_block_start") {
        const b = evento.content_block;
        if (b.type === "tool_use" || b.type === "server_tool_use") {
          aoEvento({ tipo: "ferramenta", nome: b.name, rotulo: ROTULOS_FERRAMENTAS[b.name] ?? b.name });
        }
      }
    });

    let resposta: Anthropic.Beta.BetaMessage;
    try {
      resposta = await stream.finalMessage();
      falhasSeguidas = 0;
    } catch (erro) {
      // Erros da API sobem; JSON de ferramenta ilegível ou conexão caída: tenta de novo.
      if (erro instanceof Anthropic.APIError || falhasSeguidas++ >= 2) throw erro;
      aoEvento({ tipo: "aviso", mensagem: "A conexão oscilou; tentando de novo." });
      continue;
    }
    if (resposta.container?.id) container = resposta.container.id;

    if (resposta.stop_reason === "refusal") {
      aoEvento({ tipo: "aviso", mensagem: "A Orla não pôde responder a esse pedido." });
      break;
    }

    const usosDeFerramenta = resposta.content.filter(
      (b): b is Anthropic.Beta.BetaToolUseBlock => b.type === "tool_use",
    );

    if (resposta.stop_reason === "max_tokens" && usosDeFerramenta.length > 0) {
      aoEvento({ tipo: "aviso", mensagem: "A resposta ficou longa demais e foi interrompida." });
      break;
    }

    novas.push({ role: "assistant", content: resposta.content });
    if (textoDaVolta) textoFinal = textoDaVolta;

    if (resposta.stop_reason === "pause_turn") {
      if (++retomadas > MAX_RETOMADAS) break;
      continue;
    }

    if (resposta.stop_reason !== "tool_use" || usosDeFerramenta.length === 0) break;

    const resultados = await Promise.all(usosDeFerramenta.map((b) => executarFerramenta(ctx, b)));
    novas.push({ role: "user", content: resultados });
  }

  return { novas, salvos: ctx.salvos, textoFinal };
}
