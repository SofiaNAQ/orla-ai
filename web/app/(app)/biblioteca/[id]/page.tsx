import Link from "next/link";
import { notFound } from "next/navigation";
import { BotaoConfirmar } from "@/components/BotaoConfirmar";
import { Markdown } from "@/components/Markdown";
import { exigirUsuario } from "@/lib/acesso";
import { urlsAssinadas } from "@/lib/arquivos";
import { excluirReferencia } from "../actions";

function Grupo({ titulo, valores }: { titulo: string; valores: string[] }) {
  if (!valores?.length) return null;
  return (
    <div className="flex gap-4 border-t border-linha py-3 text-sm">
      <dt className="w-28 shrink-0 text-cinza">{titulo}</dt>
      <dd className="flex flex-wrap gap-1.5">
        {valores.map((v) => (
          <span key={v} className="rounded-full bg-papel-2 px-2.5 py-0.5">
            {v}
          </span>
        ))}
      </dd>
    </div>
  );
}

export default async function Referencia({ params }: PageProps<"/biblioteca/[id]">) {
  const { id } = await params;
  const { supabase } = await exigirUsuario();
  if (!/^[0-9a-f-]{36}$/i.test(id)) notFound();
  const { data: r } = await supabase.from("referencias").select("*").eq("id", id).maybeSingle();
  if (!r) notFound();
  const url = (await urlsAssinadas(supabase, [r.arquivo_path])).get(r.arquivo_path ?? "");
  const ehImagem = r.arquivo_tipo?.startsWith("image/");
  const excluir = excluirReferencia.bind(null, r.id);

  return (
    <main className="px-6 py-8 md:px-10 md:py-12">
      <Link href="/biblioteca" className="text-sm text-cinza hover:text-tinta">
        ← Biblioteca
      </Link>
      <div className="mt-6 grid gap-10 lg:grid-cols-[minmax(0,1.2fr)_minmax(0,1fr)]">
        <div>
          {ehImagem && url ? (
            <a href={url} target="_blank" rel="noreferrer">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={url} alt={r.nome} className="w-full rounded-xl border border-linha" />
            </a>
          ) : (
            <div
              className="flex aspect-[4/3] items-end rounded-xl border border-linha p-8"
              style={{ background: r.paleta?.[0] ?? "#ECE7DE" }}
            >
              <p className="font-serifa text-4xl mix-blend-difference text-papel">{r.nome}</p>
            </div>
          )}
          {r.paleta?.length ? (
            <div className="mt-4 flex overflow-hidden rounded-lg border border-linha">
              {r.paleta.map((cor: string) => (
                <div key={cor} className="flex-1">
                  <div className="h-14" style={{ background: cor }} />
                  <p className="px-2 py-1.5 font-mono text-xs text-cinza">{cor}</p>
                </div>
              ))}
            </div>
          ) : null}
        </div>

        <div>
          <p className="text-sm text-cinza">
            {r.tipo}
            {r.status === "estudado" ? " · estudado" : ""}
          </p>
          <h1 className="mt-1 font-serifa text-4xl leading-tight md:text-5xl">{r.nome}</h1>
          {(r.autor || r.ano) && <p className="mt-2 text-tinta-2">{[r.autor, r.ano].filter(Boolean).join(", ")}</p>}

          {r.por_que && (
            <blockquote className="mt-6 border-l-2 border-destaque pl-4 text-lg leading-relaxed">{r.por_que}</blockquote>
          )}

          <dl className="mt-6">
            <Grupo titulo="Disciplina" valores={r.disciplina} />
            <Grupo titulo="Estilo" valores={r.estilo} />
            <Grupo titulo="Mood" valores={r.mood} />
            <Grupo titulo="Setor" valores={r.setor} />
            <Grupo titulo="Técnicas" valores={r.tecnicas} />
            <Grupo titulo="Palavras-chave" valores={r.palavras_chave} />
          </dl>

          <div className="mt-6 flex flex-wrap gap-2">
            <Link href={`/chat?ref=${r.id}`} className="rounded-full bg-tinta px-5 py-2.5 text-sm text-papel hover:bg-tinta-2">
              Conversar sobre isso
            </Link>
            {r.link && (
              <a href={r.link} target="_blank" rel="noreferrer" className="rounded-full border border-linha px-5 py-2.5 text-sm hover:border-tinta">
                Abrir link
              </a>
            )}
            {url && !ehImagem && (
              <a href={url} target="_blank" rel="noreferrer" className="rounded-full border border-linha px-5 py-2.5 text-sm hover:border-tinta">
                Abrir arquivo
              </a>
            )}
          </div>

          {r.resumo && (
            <section className="mt-10">
              <h2 className="font-serifa text-2xl">Leitura da Orla</h2>
              <div className="mt-3">
                <Markdown texto={r.resumo} />
              </div>
            </section>
          )}
        </div>
      </div>

      {r.analise && (
        <section className="mx-auto mt-14 max-w-3xl border-t border-linha pt-10">
          <h2 className="font-serifa text-3xl">Análise</h2>
          <div className="mt-4">
            <Markdown texto={r.analise} />
          </div>
        </section>
      )}

      <form action={excluir} className="mx-auto mt-16 max-w-3xl border-t border-linha pt-6">
        <BotaoConfirmar
          pergunta="Tirar esta referência da biblioteca? Isso não pode ser desfeito."
          className="text-sm text-cinza underline-offset-4 hover:text-destaque hover:underline"
        >
          Tirar da biblioteca
        </BotaoConfirmar>
      </form>
    </main>
  );
}
