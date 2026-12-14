import type Anthropic from "@anthropic-ai/sdk";
import type { SupabaseClient } from "@supabase/supabase-js";

export const BUCKET = "biblioteca";

export const TIPOS_IMAGEM = ["image/jpeg", "image/png", "image/webp", "image/gif"] as const;
export const TIPOS_ACEITOS = [...TIPOS_IMAGEM, "application/pdf"] as const;
type TipoImagem = (typeof TIPOS_IMAGEM)[number];

/** Anexo guardado na conversa: aponta para o arquivo no Storage, sem os bytes. */
export type BlocoAnexo = {
  type: "anexo";
  caminho: string;
  media_type: string;
  nome: string;
};

type BlocoGuardado = Anthropic.Beta.BetaContentBlockParam | Anthropic.Beta.BetaContentBlock | BlocoAnexo;

export type MensagemGuardada = {
  role: "user" | "assistant";
  content: string | BlocoGuardado[];
};

export function ehImagem(mediaType: string | null | undefined): mediaType is TipoImagem {
  return (TIPOS_IMAGEM as readonly string[]).includes(mediaType ?? "");
}

export function tipoPeloCaminho(caminho: string): string {
  const ext = caminho.split(".").pop()?.toLowerCase();
  switch (ext) {
    case "pdf":
      return "application/pdf";
    case "png":
      return "image/png";
    case "webp":
      return "image/webp";
    case "gif":
      return "image/gif";
    default:
      return "image/jpeg";
  }
}

/** Baixa um arquivo do Storage em base64 (com cache por requisição). */
export async function baixarBase64(
  supabase: SupabaseClient,
  caminho: string,
  cache: Map<string, string>,
): Promise<string | null> {
  const guardado = cache.get(caminho);
  if (guardado) return guardado;
  const { data, error } = await supabase.storage.from(BUCKET).download(caminho);
  if (error || !data) return null;
  const base64 = Buffer.from(await data.arrayBuffer()).toString("base64");
  cache.set(caminho, base64);
  return base64;
}

async function anexoParaBlocos(
  supabase: SupabaseClient,
  anexo: BlocoAnexo,
  cache: Map<string, string>,
): Promise<Anthropic.Beta.BetaContentBlockParam[]> {
  const rotulo: Anthropic.Beta.BetaTextBlockParam = {
    type: "text",
    text: `[Anexo: ${anexo.nome} · arquivo_path: ${anexo.caminho}]`,
  };
  const dados = await baixarBase64(supabase, anexo.caminho, cache);
  if (!dados) {
    return [{ type: "text", text: `${rotulo.text} (não foi possível abrir este arquivo)` }];
  }
  if (anexo.media_type === "application/pdf") {
    return [
      rotulo,
      {
        type: "document",
        title: anexo.nome,
        source: { type: "base64", media_type: "application/pdf", data: dados },
      },
    ];
  }
  if (ehImagem(anexo.media_type)) {
    return [rotulo, { type: "image", source: { type: "base64", media_type: anexo.media_type, data: dados } }];
  }
  return [{ type: "text", text: `${rotulo.text} (tipo de arquivo não suportado)` }];
}

/** Converte a conversa guardada no formato que a API recebe. */
export async function montarMensagens(
  supabase: SupabaseClient,
  guardadas: MensagemGuardada[],
  cache: Map<string, string>,
): Promise<Anthropic.Beta.BetaMessageParam[]> {
  const saida: Anthropic.Beta.BetaMessageParam[] = [];
  for (const m of guardadas) {
    if (typeof m.content === "string") {
      saida.push({ role: m.role, content: m.content });
      continue;
    }
    const blocos: Anthropic.Beta.BetaContentBlockParam[] = [];
    for (const b of m.content) {
      if (b.type === "anexo") {
        blocos.push(...(await anexoParaBlocos(supabase, b as BlocoAnexo, cache)));
      } else {
        blocos.push(b as Anthropic.Beta.BetaContentBlockParam);
      }
    }
    saida.push({ role: m.role, content: blocos });
  }
  return saida;
}
