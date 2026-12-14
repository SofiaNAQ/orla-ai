import type { Metadata } from "next";
import Link from "next/link";
import { AdicionarReferencias } from "@/components/AdicionarReferencias";
import { CartaoReferencia, type ReferenciaResumo } from "@/components/CartaoReferencia";
import { exigirUsuario } from "@/lib/acesso";
import { urlsAssinadas } from "@/lib/arquivos";
import { consultaDeBusca } from "@/lib/busca";
import { DISCIPLINAS, ESTILOS, MOODS, TIPOS } from "@/lib/taxonomia";

export const metadata: Metadata = { title: "Biblioteca" };

const FILTROS = [
  { campo: "tipo", rotulo: "Tipo", opcoes: TIPOS },
  { campo: "disciplina", rotulo: "Disciplina", opcoes: DISCIPLINAS },
  { campo: "estilo", rotulo: "Estilo", opcoes: ESTILOS },
  { campo: "mood", rotulo: "Mood", opcoes: MOODS },
] as const;

export default async function Biblioteca({ searchParams }: PageProps<"/biblioteca">) {
  const { supabase } = await exigirUsuario();
  const params = await searchParams;
  const valor = (k: string) => (typeof params[k] === "string" ? (params[k] as string) : "");
  const q = valor("q").trim();

  let consulta = supabase
    .from("referencias")
    .select("id,nome,tipo,disciplina,paleta,arquivo_path,arquivo_tipo,link", { count: "exact" })
    .order("criado_em", { ascending: false })
    .limit(120);
  const termos = consultaDeBusca(q);
  if (termos) consulta = consulta.textSearch("busca", termos, { config: "portuguese" });
  if (valor("tipo")) consulta = consulta.eq("tipo", valor("tipo"));
  for (const campo of ["disciplina", "estilo", "mood"] as const) {
    if (valor(campo)) consulta = consulta.contains(campo, [valor(campo)]);
  }
  const { data: referencias, count } = await consulta;
  const urls = await urlsAssinadas(supabase, (referencias ?? []).map((r) => r.arquivo_path));
  const filtrando = Boolean(q || FILTROS.some((f) => valor(f.campo)));

  return (
    <main className="px-6 py-10 md:px-10 md:py-14">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="font-serifa text-5xl md:text-6xl">Biblioteca</h1>
          <p className="mt-2 text-cinza">
            {count ?? 0} {count === 1 ? "item" : "itens"}
            {filtrando ? " encontrados" : ""}
          </p>
        </div>
        <AdicionarReferencias abertoInicial={valor("adicionar") === "1"} />
      </div>

      <form className="mt-8 flex flex-wrap items-center gap-2 border-y border-linha py-4" role="search">
        <input
          name="q"
          defaultValue={q}
          placeholder="Buscar: embalagem minimalista, tipografia expressiva…"
          aria-label="Buscar na biblioteca"
          className="h-10 min-w-60 flex-1 rounded-full border border-linha bg-white/60 px-4 text-sm outline-none focus:border-tinta"
        />
        {FILTROS.map((f) => (
          <select
            key={f.campo}
            name={f.campo}
            defaultValue={valor(f.campo)}
            aria-label={f.rotulo}
            className="h-10 rounded-full border border-linha bg-white/60 px-3 text-sm outline-none focus:border-tinta"
          >
            <option value="">{f.rotulo}</option>
            {f.opcoes.map((o) => (
              <option key={o} value={o}>
                {o}
              </option>
            ))}
          </select>
        ))}
        <button className="h-10 rounded-full bg-tinta px-5 text-sm text-papel">Filtrar</button>
        {filtrando && (
          <Link href="/biblioteca" className="px-2 text-sm text-cinza hover:text-tinta">
            Limpar
          </Link>
        )}
      </form>

      {referencias?.length ? (
        <div className="mt-8 columns-2 gap-4 md:columns-3 xl:columns-4 2xl:columns-5">
          {referencias.map((r) => (
            <CartaoReferencia key={r.id} referencia={r as ReferenciaResumo} url={urls.get(r.arquivo_path ?? "")} />
          ))}
        </div>
      ) : (
        <div className="mt-16 max-w-md">
          <p className="font-serifa text-3xl">{filtrando ? "Nada por aqui." : "Sua biblioteca começa aqui."}</p>
          <p className="mt-2 text-cinza">
            {filtrando
              ? "Tente menos filtros ou outras palavras. Ou pergunte à Orla na conversa: ela busca de um jeito mais flexível."
              : "Envie imagens, PDFs ou links. A Orla classifica por tipo, estilo, cor, mood e palavras-chave."}
          </p>
        </div>
      )}
    </main>
  );
}
