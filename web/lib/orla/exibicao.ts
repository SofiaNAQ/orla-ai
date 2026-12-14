import { ROTULOS_FERRAMENTAS } from "./ferramentas";
import type { MensagemGuardada } from "./mensagens";

export type AnexoExibido = { nome: string; media_type: string; url?: string; caminho?: string };

export type ItemChat = {
  id: string;
  papel: "pessoa" | "orla";
  texto: string;
  anexos?: AnexoExibido[];
  ferramentas?: string[];
  aviso?: string;
};

/** Converte a conversa guardada no que a tela mostra (sem pensamentos e resultados de ferramentas). */
export function paraExibicao(mensagens: MensagemGuardada[]): ItemChat[] {
  const itens: ItemChat[] = [];
  mensagens.forEach((m, i) => {
    const blocos = typeof m.content === "string" ? [{ type: "text" as const, text: m.content }] : m.content;
    if (m.role === "user") {
      const texto = blocos.flatMap((b) => (b.type === "text" ? [b.text] : [])).join("\n\n");
      const anexos = blocos.flatMap((b) =>
        b.type === "anexo" ? [{ nome: b.nome, media_type: b.media_type, caminho: b.caminho }] : [],
      );
      if (!texto && anexos.length === 0) return; // só resultados de ferramentas
      itens.push({ id: `m${i}`, papel: "pessoa", texto, anexos });
      return;
    }
    const texto = blocos.flatMap((b) => (b.type === "text" ? [b.text] : [])).join("\n\n");
    const ferramentas = blocos.flatMap((b) =>
      b.type === "tool_use" || b.type === "server_tool_use" ? [ROTULOS_FERRAMENTAS[b.name] ?? b.name] : [],
    );
    const anterior = itens.at(-1);
    if (anterior?.papel === "orla") {
      anterior.texto = [anterior.texto, texto].filter(Boolean).join("\n\n");
      anterior.ferramentas = [...(anterior.ferramentas ?? []), ...ferramentas];
    } else {
      itens.push({ id: `m${i}`, papel: "orla", texto, ferramentas });
    }
  });
  return itens;
}
