import Link from "next/link";
import { exigirUsuario } from "@/lib/acesso";
import { urlsAssinadas } from "@/lib/arquivos";
import { ATALHOS } from "@/lib/atalhos";
import { CartaoReferencia, type ReferenciaResumo } from "@/components/CartaoReferencia";

export default async function Inicio() {
  const { supabase } = await exigirUsuario();
  const [{ data: referencias, count }, { data: conversas }] = await Promise.all([
    supabase
      .from("referencias")
      .select("id,nome,tipo,disciplina,paleta,arquivo_path,arquivo_tipo,link", { count: "exact" })
      .order("criado_em", { ascending: false })
      .limit(8),
    supabase.from("conversas").select("id,titulo,atualizado_em").order("atualizado_em", { ascending: false }).limit(5),
  ]);
  const urls = await urlsAssinadas(supabase, (referencias ?? []).map((r) => r.arquivo_path));

  return (
    <main className="mx-auto max-w-6xl px-6 py-10 md:px-10 md:py-14">
      <h1 className="font-serifa text-5xl leading-[1.05] md:text-7xl">
        O que vamos <span className="italic">criar</span> hoje?
      </h1>
      <p className="mt-4 max-w-xl text-lg text-cinza">
        Mande referências, cole um briefing ou peça um quiz. A Orla organiza e pensa junto com você.
      </p>

      <section className="mt-10 grid gap-px overflow-hidden rounded-xl border border-linha bg-linha sm:grid-cols-2 lg:grid-cols-3">
        <Link href="/biblioteca?adicionar=1" className="group bg-tinta p-6 text-papel transition hover:bg-tinta-2">
          <p className="font-serifa text-2xl">Catalogar referências</p>
          <p className="mt-2 text-sm text-papel/70">Envie imagens, PDFs ou links. A Orla classifica e guarda.</p>
          <p className="mt-6 text-sm text-destaque transition group-hover:translate-x-1">Adicionar →</p>
        </Link>
        {Object.entries(ATALHOS).slice(0, 5).map(([chave, a]) => (
          <Link key={chave} href={`/chat?p=${chave}`} className="group bg-papel p-6 transition hover:bg-papel-2">
            <p className="font-serifa text-2xl">{a.titulo}</p>
            <p className="mt-2 text-sm text-cinza">{a.descricao}</p>
            <p className="mt-6 text-sm text-tinta-2 transition group-hover:translate-x-1">Começar →</p>
          </Link>
        ))}
      </section>

      <section className="mt-14">
        <div className="flex items-baseline justify-between border-b border-linha pb-3">
          <h2 className="font-serifa text-3xl">Na sua biblioteca</h2>
          <Link href="/biblioteca" className="text-sm text-cinza hover:text-tinta">
            {count ? `Ver ${count} ${count === 1 ? "item" : "itens"} →` : ""}
          </Link>
        </div>
        {referencias?.length ? (
          <div className="mt-6 grid grid-cols-2 gap-4 md:grid-cols-4">
            {referencias.map((r) => (
              <CartaoReferencia key={r.id} referencia={r as ReferenciaResumo} url={urls.get(r.arquivo_path ?? "")} quadrado />
            ))}
          </div>
        ) : (
          <p className="mt-6 text-cinza">
            Sua biblioteca está vazia.{" "}
            <Link href="/biblioteca?adicionar=1" className="text-tinta underline underline-offset-4">
              Comece adicionando algumas referências.
            </Link>
          </p>
        )}
      </section>

      {conversas?.length ? (
        <section className="mt-14">
          <h2 className="border-b border-linha pb-3 font-serifa text-3xl">Conversas recentes</h2>
          <ul className="divide-y divide-linha">
            {conversas.map((c) => (
              <li key={c.id}>
                <Link href={`/chat/${c.id}`} className="flex items-baseline justify-between gap-4 py-3 hover:text-destaque">
                  <span className="truncate">{c.titulo}</span>
                  <span className="shrink-0 text-xs text-cinza">
                    {new Date(c.atualizado_em).toLocaleDateString("pt-BR", { day: "numeric", month: "short" })}
                  </span>
                </Link>
              </li>
            ))}
          </ul>
        </section>
      ) : null}
    </main>
  );
}
