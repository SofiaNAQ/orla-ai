import type Anthropic from "@anthropic-ai/sdk";
import type { SupabaseClient } from "@supabase/supabase-js";
import { z } from "zod";
import { consultaDeBusca } from "@/lib/busca";
import { TIPOS } from "@/lib/taxonomia";
import { baixarBase64, ehImagem, tipoPeloCaminho } from "./mensagens";

export type ContextoFerramentas = {
  supabase: SupabaseClient;
  userId: string;
  /** ids das referências criadas nesta execução */
  salvos: string[];
  cacheArquivos: Map<string, string>;
};

const lista = z.array(z.string().trim().min(1)).max(30);

const camposReferencia = {
  nome: z.string().trim().min(1).max(200),
  tipo: z.enum(TIPOS),
  disciplina: lista.default([]),
  estilo: lista.default([]),
  mood: lista.default([]),
  setor: lista.default([]),
  tecnicas: lista.default([]),
  paleta: z.array(z.string().regex(/^#[0-9a-fA-F]{6}$/)).max(8).default([]),
  palavras_chave: lista.default([]),
  link: z.string().url().max(2000).nullish(),
  arquivo_path: z.string().max(500).nullish(),
  autor: z.string().max(200).nullish(),
  ano: z.number().int().min(1000).max(2100).nullish(),
  por_que: z.string().max(3000).nullish(),
  resumo: z.string().max(5000).nullish(),
  analise: z.string().max(60000).nullish(),
};

const SalvarInput = z.object(camposReferencia);
const AtualizarInput = z
  .object({ id: z.string().uuid() })
  .extend(
    Object.fromEntries(Object.entries(camposReferencia).map(([k, v]) => [k, v.optional()])) as {
      [K in keyof typeof camposReferencia]: z.ZodOptional<(typeof camposReferencia)[K]>;
    },
  )
  .extend({ status: z.enum(["novo", "catalogado", "estudado"]).optional() });
const BuscarInput = z.object({
  texto: z.string().max(300).nullish(),
  tipo: z.enum(TIPOS).nullish(),
  disciplina: lista.nullish(),
  estilo: lista.nullish(),
  mood: lista.nullish(),
  setor: lista.nullish(),
  tecnicas: lista.nullish(),
  link: z.string().max(2000).nullish(),
  limite: z.number().int().min(1).max(30).nullish(),
});
const VerInput = z.object({ id: z.string().uuid() });

const arr = (descricao: string) => ({ type: "array", items: { type: "string" }, description: descricao });
const propriedadesReferencia = {
  nome: { type: "string", description: "Nome curto e descritivo do item" },
  tipo: { type: "string", enum: [...TIPOS] },
  disciplina: arr("Valores da taxonomia de Disciplina"),
  estilo: arr("Valores da taxonomia de Estilo"),
  mood: arr("Valores da taxonomia de Mood"),
  setor: arr("Mercado ou segmento (moda, saúde, fintech, cultura...)"),
  tecnicas: arr("Recursos usados (grid modular, colagem...)"),
  paleta: arr("3 a 6 cores em hex (#RRGGBB), da mais para a menos dominante"),
  palavras_chave: arr("5 a 10 termos em minúsculas e no singular"),
  link: { type: "string", description: "URL de origem, se houver" },
  arquivo_path: { type: "string", description: "arquivo_path do anexo, exatamente como veio na conversa" },
  autor: { type: "string", description: "Autor ou estúdio, só se souber com certeza" },
  ano: { type: "integer", description: "Ano do trabalho, só se souber com certeza" },
  por_que: { type: "string", description: "Por que é referência: o que vale aprender ou levar (2 a 3 frases)" },
  resumo: { type: "string", description: "Descrição objetiva e leitura curta da Orla" },
  analise: { type: "string", description: "Análise completa em markdown (para livros: sumário e ideias centrais com páginas)" },
} as const;

export const FERRAMENTAS: Anthropic.Beta.BetaToolUnion[] = [
  {
    name: "buscar_biblioteca",
    description:
      "Busca itens na biblioteca da pessoa. Use texto livre e/ou filtros da taxonomia. Os filtros de lista trazem itens que tenham pelo menos um dos valores. Se vier pouca coisa, tente de novo com menos filtros. Use 'link' para checar duplicatas antes de salvar.",
    eager_input_streaming: true,
    input_schema: {
      type: "object",
      properties: {
        texto: { type: "string", description: "Palavras para buscar em nome, palavras-chave, categorias e análises" },
        tipo: { type: "string", enum: [...TIPOS] },
        disciplina: arr("Filtro por disciplina"),
        estilo: arr("Filtro por estilo"),
        mood: arr("Filtro por mood"),
        setor: arr("Filtro por setor"),
        tecnicas: arr("Filtro por técnicas"),
        link: { type: "string", description: "Busca exata por link de origem" },
        limite: { type: "integer", description: "Máximo de itens (padrão 12, máximo 30)" },
      },
    },
  },
  {
    name: "ver_referencia",
    description: "Abre um item da biblioteca pelo id, com todos os campos, a análise e a imagem (quando houver).",
    eager_input_streaming: true,
    input_schema: { type: "object", properties: { id: { type: "string" } }, required: ["id"] },
  },
  {
    name: "salvar_referencia",
    description:
      "Cria um item novo na biblioteca da pessoa. Antes, busque para não duplicar. Para anexos, passe o arquivo_path recebido na conversa.",
    eager_input_streaming: true,
    input_schema: {
      type: "object",
      properties: propriedadesReferencia,
      required: ["nome", "tipo", "palavras_chave", "por_que", "resumo"],
    },
  },
  {
    name: "atualizar_referencia",
    description:
      "Atualiza campos de um item existente. Envie só o id e os campos que mudam. Listas enviadas substituem as anteriores. Use status 'estudado' quando o material tiver sido estudado.",
    eager_input_streaming: true,
    input_schema: {
      type: "object",
      properties: {
        id: { type: "string" },
        ...propriedadesReferencia,
        status: { type: "string", enum: ["novo", "catalogado", "estudado"] },
      },
      required: ["id"],
    },
  },
  { type: "web_fetch_20260318", name: "web_fetch", max_uses: 5 },
];

export const ROTULOS_FERRAMENTAS: Record<string, string> = {
  buscar_biblioteca: "Procurando na biblioteca",
  ver_referencia: "Abrindo referência",
  salvar_referencia: "Salvando na biblioteca",
  atualizar_referencia: "Atualizando referência",
  web_fetch: "Lendo o link",
};

const CAMPOS_RESUMO =
  "id,nome,tipo,disciplina,estilo,mood,setor,tecnicas,paleta,palavras_chave,link,autor,ano,por_que,status,arquivo_path";

function normalizarPalavras(p: string[]): string[] {
  return [...new Set(p.map((x) => x.trim().toLowerCase()).filter(Boolean))];
}

function limparVazios<T extends Record<string, unknown>>(obj: T): Partial<T> {
  return Object.fromEntries(Object.entries(obj).filter(([, v]) => v !== undefined)) as Partial<T>;
}

type Resultado = string | Anthropic.Beta.BetaToolResultBlockParam["content"];

class ErroFerramenta extends Error {}

function validarCaminho(ctx: ContextoFerramentas, caminho: string | null | undefined) {
  if (caminho && !caminho.startsWith(`${ctx.userId}/`)) {
    throw new ErroFerramenta("arquivo_path inválido: use exatamente o caminho informado no anexo.");
  }
}

async function buscar(ctx: ContextoFerramentas, entrada: z.infer<typeof BuscarInput>): Promise<Resultado> {
  const consulta = (modo: "e" | "ou") => {
    let q = ctx.supabase
      .from("referencias")
      .select(CAMPOS_RESUMO)
      .order("criado_em", { ascending: false })
      .limit(entrada.limite ?? 12);
    const termos = entrada.texto ? consultaDeBusca(entrada.texto, modo) : null;
    if (termos) q = q.textSearch("busca", termos, { config: "portuguese" });
    if (entrada.tipo) q = q.eq("tipo", entrada.tipo);
    if (entrada.link) q = q.eq("link", entrada.link);
    for (const campo of ["disciplina", "estilo", "mood", "setor", "tecnicas"] as const) {
      const valores = entrada[campo];
      if (valores?.length) q = q.overlaps(campo, valores);
    }
    return q;
  };

  let { data, error } = await consulta("e");
  let aviso = "";
  if (!error && data?.length === 0 && consultaDeBusca(entrada.texto ?? "")?.includes("&")) {
    ({ data, error } = await consulta("ou"));
    if (data?.length) aviso = "Nenhum item tinha todas as palavras; mostrando itens com qualquer uma delas. ";
  }
  if (error) throw new ErroFerramenta(`Erro na busca: ${error.message}`);
  const { count } = await ctx.supabase.from("referencias").select("id", { count: "exact", head: true });
  return JSON.stringify({
    aviso: aviso || undefined,
    total_na_biblioteca: count ?? undefined,
    itens: (data ?? []).map(({ arquivo_path, ...resto }) => ({ ...resto, tem_arquivo: Boolean(arquivo_path) })),
  });
}

async function ver(ctx: ContextoFerramentas, { id }: z.infer<typeof VerInput>): Promise<Resultado> {
  const { data, error } = await ctx.supabase.from("referencias").select("*").eq("id", id).maybeSingle();
  if (error) throw new ErroFerramenta(error.message);
  if (!data) throw new ErroFerramenta("Item não encontrado na biblioteca.");
  // eslint-disable-next-line @typescript-eslint/no-unused-vars
  const { busca, user_id, ...item } = data;
  const blocos: Anthropic.Beta.BetaToolResultBlockParam["content"] = [{ type: "text", text: JSON.stringify(item) }];
  if (item.arquivo_path && ehImagem(item.arquivo_tipo)) {
    const dados = await baixarBase64(ctx.supabase, item.arquivo_path, ctx.cacheArquivos);
    if (dados) blocos.push({ type: "image", source: { type: "base64", media_type: item.arquivo_tipo, data: dados } });
  } else if (item.arquivo_path) {
    blocos.push({
      type: "text",
      text: "O arquivo deste item é um PDF. Se precisar lê-lo, peça para a pessoa anexá-lo na conversa.",
    });
  }
  return blocos;
}

async function salvar(ctx: ContextoFerramentas, entrada: z.infer<typeof SalvarInput>): Promise<Resultado> {
  validarCaminho(ctx, entrada.arquivo_path);
  if (entrada.link) {
    const { data: existente } = await ctx.supabase
      .from("referencias")
      .select("id,nome")
      .eq("link", entrada.link)
      .maybeSingle();
    if (existente) {
      throw new ErroFerramenta(
        `Já existe um item com este link: "${existente.nome}" (id ${existente.id}). Use atualizar_referencia se quiser completar.`,
      );
    }
  }
  const { data, error } = await ctx.supabase
    .from("referencias")
    .insert({
      ...entrada,
      user_id: ctx.userId,
      palavras_chave: normalizarPalavras(entrada.palavras_chave),
      arquivo_tipo: entrada.arquivo_path ? tipoPeloCaminho(entrada.arquivo_path) : null,
      paleta: entrada.paleta.map((c) => c.toUpperCase()),
      status: "catalogado",
    })
    .select("id,nome")
    .single();
  if (error) throw new ErroFerramenta(`Não foi possível salvar: ${error.message}`);
  ctx.salvos.push(data.id);
  return JSON.stringify({ salvo: true, id: data.id, nome: data.nome, pagina: `/biblioteca/${data.id}` });
}

async function atualizar(ctx: ContextoFerramentas, entrada: z.infer<typeof AtualizarInput>): Promise<Resultado> {
  const { id, ...campos } = entrada;
  validarCaminho(ctx, campos.arquivo_path);
  const mudancas: Record<string, unknown> = limparVazios(campos);
  if (campos.palavras_chave) mudancas.palavras_chave = normalizarPalavras(campos.palavras_chave);
  if (campos.paleta) mudancas.paleta = campos.paleta.map((c) => c.toUpperCase());
  if (campos.arquivo_path) mudancas.arquivo_tipo = tipoPeloCaminho(campos.arquivo_path);
  if (Object.keys(mudancas).length === 0) throw new ErroFerramenta("Nenhum campo para atualizar.");
  const { data, error } = await ctx.supabase
    .from("referencias")
    .update(mudancas)
    .eq("id", id)
    .select("id,nome")
    .maybeSingle();
  if (error) throw new ErroFerramenta(`Não foi possível atualizar: ${error.message}`);
  if (!data) throw new ErroFerramenta("Item não encontrado na biblioteca.");
  return JSON.stringify({ atualizado: true, id: data.id, nome: data.nome, campos: Object.keys(mudancas) });
}

/** Executa uma ferramenta da Orla e devolve o tool_result. */
export async function executarFerramenta(
  ctx: ContextoFerramentas,
  bloco: Anthropic.Beta.BetaToolUseBlock,
): Promise<Anthropic.Beta.BetaToolResultBlockParam> {
  const erro = (mensagem: string): Anthropic.Beta.BetaToolResultBlockParam => ({
    type: "tool_result",
    tool_use_id: bloco.id,
    is_error: true,
    content: mensagem,
  });

  const esquemas = {
    buscar_biblioteca: [BuscarInput, buscar],
    ver_referencia: [VerInput, ver],
    salvar_referencia: [SalvarInput, salvar],
    atualizar_referencia: [AtualizarInput, atualizar],
  } as const;

  const par = esquemas[bloco.name as keyof typeof esquemas];
  if (!par) return erro(`Ferramenta desconhecida: ${bloco.name}`);
  const [esquema, executar] = par;
  const entrada = esquema.safeParse(bloco.input);
  if (!entrada.success) {
    return erro(`Entrada inválida: ${z.prettifyError(entrada.error)}`);
  }
  try {
    // @ts-expect-error cada executor recebe o tipo do seu esquema
    const conteudo = await executar(ctx, entrada.data);
    return { type: "tool_result", tool_use_id: bloco.id, content: conteudo };
  } catch (e) {
    if (e instanceof ErroFerramenta) return erro(e.message);
    console.error(`[orla] erro em ${bloco.name}`, e);
    return erro("Erro inesperado ao executar a ferramenta.");
  }
}
