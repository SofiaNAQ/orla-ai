"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useRef, useState, type DragEvent } from "react";
import { ATALHOS } from "@/lib/atalhos";
import type { ItemChat } from "@/lib/orla/exibicao";
import { criarSupabaseNavegador } from "@/lib/supabase/client";
import { arquivoAceito, enviarArquivo, type AnexoEnviado } from "@/lib/upload";
import { IconeArquivo, IconeClipe, IconeEnviar, IconeFechar } from "./Icones";
import { Markdown } from "./Markdown";

type AnexoPendente = { chave: string; nome: string; estado: "enviando" | "pronto" | "erro"; anexo?: AnexoEnviado; erro?: string };

type Evento =
  | { tipo: "conversa"; id: string }
  | { tipo: "texto"; delta: string }
  | { tipo: "ferramenta"; nome: string; rotulo: string }
  | { tipo: "aviso"; mensagem: string }
  | { tipo: "erro"; mensagem: string }
  | { tipo: "fim" };

export function Chat({
  conversaId,
  inicial,
  textoInicial = "",
}: {
  conversaId?: string;
  inicial: ItemChat[];
  textoInicial?: string;
}) {
  const router = useRouter();
  const [itens, setItens] = useState<ItemChat[]>(inicial);
  const [texto, setTexto] = useState(textoInicial);
  const [anexos, setAnexos] = useState<AnexoPendente[]>([]);
  const [respondendo, setRespondendo] = useState(false);
  const [arrastando, setArrastando] = useState(false);
  const idConversa = useRef(conversaId);
  const fim = useRef<HTMLDivElement>(null);
  const campo = useRef<HTMLTextAreaElement>(null);
  const seletor = useRef<HTMLInputElement>(null);

  useEffect(() => {
    fim.current?.scrollIntoView({ behavior: "smooth", block: "end" });
  }, [itens]);

  useEffect(() => {
    const c = campo.current;
    if (!c) return;
    c.style.height = "auto";
    c.style.height = `${Math.min(c.scrollHeight, 240)}px`;
  }, [texto]);

  useEffect(() => {
    if (textoInicial) {
      campo.current?.focus();
      campo.current?.setSelectionRange(textoInicial.length, textoInicial.length);
    }
  }, [textoInicial]);

  async function adicionarArquivos(lista: FileList | File[]) {
    const arquivos = Array.from(lista);
    if (arquivos.length === 0) return;
    const supabase = criarSupabaseNavegador();
    const { data } = await supabase.auth.getUser();
    if (!data.user) return;
    for (const arquivo of arquivos) {
      const chave = crypto.randomUUID();
      if (!arquivoAceito(arquivo)) {
        setAnexos((a) => [...a, { chave, nome: arquivo.name, estado: "erro", erro: "Só imagens ou PDF" }]);
        continue;
      }
      setAnexos((a) => [...a, { chave, nome: arquivo.name || "imagem colada", estado: "enviando" }]);
      enviarArquivo(supabase, data.user.id, arquivo)
        .then((anexo) => setAnexos((a) => a.map((x) => (x.chave === chave ? { ...x, estado: "pronto", anexo } : x))))
        .catch((e: Error) =>
          setAnexos((a) => a.map((x) => (x.chave === chave ? { ...x, estado: "erro", erro: e.message } : x))),
        );
    }
  }

  const prontos = anexos.filter((a) => a.estado === "pronto" && a.anexo).map((a) => a.anexo!);
  const enviandoArquivos = anexos.some((a) => a.estado === "enviando");
  const podeEnviar = !respondendo && !enviandoArquivos && (texto.trim().length > 0 || prontos.length > 0);

  function atualizarUltimo(f: (item: ItemChat) => ItemChat) {
    setItens((lista) => [...lista.slice(0, -1), f(lista[lista.length - 1])]);
  }

  async function enviar() {
    if (!podeEnviar) return;
    const mensagem = texto;
    const enviados = prontos;
    setTexto("");
    setAnexos([]);
    setRespondendo(true);
    setItens((lista) => [
      ...lista,
      {
        id: crypto.randomUUID(),
        papel: "pessoa",
        texto: mensagem,
        anexos: enviados.map((a) => ({ nome: a.nome, media_type: a.media_type, url: a.previa })),
      },
      { id: crypto.randomUUID(), papel: "orla", texto: "", ferramentas: [] },
    ]);

    try {
      const resposta = await fetch("/api/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          conversaId: idConversa.current,
          texto: mensagem,
          anexos: enviados.map(({ caminho, media_type, nome }) => ({ caminho, media_type, nome })),
        }),
      });
      if (!resposta.ok || !resposta.body) {
        const corpo = await resposta.json().catch(() => ({}));
        throw new Error(corpo.erro ?? "Não foi possível falar com a Orla.");
      }
      const leitor = resposta.body.pipeThrough(new TextDecoderStream()).getReader();
      let resto = "";
      for (;;) {
        const { value, done } = await leitor.read();
        if (done) break;
        resto += value;
        const linhas = resto.split("\n");
        resto = linhas.pop() ?? "";
        for (const linha of linhas) {
          if (!linha.trim()) continue;
          const e = JSON.parse(linha) as Evento;
          if (e.tipo === "conversa" && !idConversa.current) {
            idConversa.current = e.id;
            window.history.replaceState(null, "", `/chat/${e.id}`);
          } else if (e.tipo === "texto") {
            atualizarUltimo((it) => ({ ...it, texto: it.texto + e.delta }));
          } else if (e.tipo === "ferramenta") {
            atualizarUltimo((it) => ({ ...it, texto: it.texto && !it.texto.endsWith("\n\n") ? it.texto + "\n\n" : it.texto, ferramentas: [...(it.ferramentas ?? []), e.rotulo] }));
          } else if (e.tipo === "aviso" || e.tipo === "erro") {
            atualizarUltimo((it) => ({ ...it, aviso: e.mensagem }));
          }
        }
      }
    } catch (e) {
      atualizarUltimo((it) => ({ ...it, aviso: (e as Error).message }));
    } finally {
      setRespondendo(false);
      router.refresh();
    }
  }

  function aoSoltar(e: DragEvent) {
    e.preventDefault();
    setArrastando(false);
    if (e.dataTransfer.files.length) adicionarArquivos(e.dataTransfer.files);
  }

  return (
    <div
      className="relative flex h-[calc(100dvh-7.5rem)] flex-col md:h-screen"
      onDragOver={(e) => {
        e.preventDefault();
        setArrastando(true);
      }}
      onDragLeave={(e) => {
        if (e.currentTarget === e.target) setArrastando(false);
      }}
      onDrop={aoSoltar}
    >
      {arrastando && (
        <div className="pointer-events-none absolute inset-3 z-10 flex items-center justify-center rounded-2xl border-2 border-dashed border-destaque bg-papel/90">
          <p className="font-serifa text-3xl">Solte para anexar</p>
        </div>
      )}

      <div className="flex-1 overflow-y-auto">
        <div className="mx-auto max-w-3xl px-5 py-8 md:px-8">
          {itens.length === 0 ? (
            <Vazio />
          ) : (
            <div className="flex flex-col gap-8">
              {itens.map((item, i) => (
                <Mensagem key={item.id} item={item} pensando={respondendo && i === itens.length - 1} />
              ))}
            </div>
          )}
          <div ref={fim} />
        </div>
      </div>

      <div className="border-t border-linha bg-papel px-4 pt-3 pb-4 md:px-8">
        <div className="mx-auto max-w-3xl">
          {anexos.length > 0 && (
            <ul className="mb-2 flex flex-wrap gap-2">
              {anexos.map((a) => (
                <li
                  key={a.chave}
                  className={`flex items-center gap-2 rounded-full border py-1 pr-1.5 pl-2 text-xs ${
                    a.estado === "erro" ? "border-destaque text-destaque" : "border-linha"
                  }`}
                  title={a.erro}
                >
                  {a.anexo?.previa ? (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img src={a.anexo.previa} alt="" className="size-6 rounded object-cover" />
                  ) : (
                    <IconeArquivo className="size-4" />
                  )}
                  <span className="max-w-40 truncate">{a.estado === "erro" ? a.erro : a.nome}</span>
                  {a.estado === "enviando" && <span className="pulsar text-cinza">enviando</span>}
                  <button
                    type="button"
                    aria-label={`Remover ${a.nome}`}
                    onClick={() => setAnexos((l) => l.filter((x) => x.chave !== a.chave))}
                    className="rounded-full p-0.5 hover:bg-papel-2"
                  >
                    <IconeFechar className="size-3.5" />
                  </button>
                </li>
              ))}
            </ul>
          )}
          <form
            onSubmit={(e) => {
              e.preventDefault();
              enviar();
            }}
            className="flex items-end gap-2 rounded-2xl border border-linha bg-white/70 p-2 transition focus-within:border-tinta"
          >
            <button
              type="button"
              onClick={() => seletor.current?.click()}
              aria-label="Anexar imagem ou PDF"
              className="rounded-xl p-2.5 text-cinza transition hover:bg-papel-2 hover:text-tinta"
            >
              <IconeClipe className="size-5" />
            </button>
            <input
              ref={seletor}
              type="file"
              multiple
              accept="image/jpeg,image/png,image/webp,image/gif,application/pdf"
              className="hidden"
              onChange={(e) => {
                if (e.target.files) adicionarArquivos(e.target.files);
                e.target.value = "";
              }}
            />
            <textarea
              ref={campo}
              value={texto}
              onChange={(e) => setTexto(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === "Enter" && !e.shiftKey && !e.nativeEvent.isComposing) {
                  e.preventDefault();
                  enviar();
                }
              }}
              onPaste={(e) => {
                const arquivos = Array.from(e.clipboardData.files);
                if (arquivos.length) {
                  e.preventDefault();
                  adicionarArquivos(arquivos);
                }
              }}
              rows={1}
              placeholder="Escreva, cole um print ou arraste referências…"
              aria-label="Mensagem para a Orla"
              className="max-h-60 flex-1 resize-none bg-transparent px-1 py-2.5 text-[0.975rem] outline-none placeholder:text-cinza"
            />
            <button
              type="submit"
              disabled={!podeEnviar}
              aria-label="Enviar"
              className="rounded-xl bg-tinta p-2.5 text-papel transition hover:bg-tinta-2 disabled:bg-linha disabled:text-cinza"
            >
              <IconeEnviar className="size-5" />
            </button>
          </form>
          <p className="mt-2 text-center text-xs text-cinza">
            A Orla pode errar. Ela ajuda a pensar; a decisão é sua.
          </p>
        </div>
      </div>
    </div>
  );
}

function Vazio() {
  return (
    <div className="pt-10 md:pt-20">
      <h1 className="font-serifa text-5xl leading-tight md:text-6xl">
        Sobre o que vamos <span className="italic">conversar</span>?
      </h1>
      <p className="mt-3 text-cinza">Escolha um começo ou escreva do seu jeito.</p>
      <div className="mt-8 flex flex-wrap gap-2">
        {Object.entries(ATALHOS).map(([chave, a]) => (
          <Link
            key={chave}
            href={`/chat?p=${chave}`}
            className="rounded-full border border-linha px-4 py-2 text-sm transition hover:border-tinta hover:bg-white/60"
          >
            {a.titulo}
          </Link>
        ))}
      </div>
    </div>
  );
}

function Mensagem({ item, pensando }: { item: ItemChat; pensando: boolean }) {
  if (item.papel === "pessoa") {
    return (
      <div className="flex flex-col items-end gap-2">
        {item.anexos?.length ? (
          <div className="flex flex-wrap justify-end gap-2">
            {item.anexos.map((a, i) =>
              a.url && a.media_type.startsWith("image/") ? (
                // eslint-disable-next-line @next/next/no-img-element
                <img key={i} src={a.url} alt={a.nome} className="max-h-48 max-w-60 rounded-lg border border-linha object-cover" />
              ) : (
                <span key={i} className="flex items-center gap-2 rounded-lg border border-linha px-3 py-2 text-sm">
                  <IconeArquivo className="size-4" /> {a.nome}
                </span>
              ),
            )}
          </div>
        ) : null}
        {item.texto && (
          <p className="max-w-[85%] rounded-2xl rounded-br-md bg-tinta px-4 py-2.5 whitespace-pre-wrap text-papel">
            {item.texto}
          </p>
        )}
      </div>
    );
  }

  const ferramentas = [...new Set(item.ferramentas ?? [])];
  return (
    <div className="flex gap-3">
      <span aria-hidden className="mt-0.5 font-serifa text-xl text-destaque italic">o</span>
      <div className="min-w-0 flex-1">
        {ferramentas.length > 0 && (
          <div className="mb-2 flex flex-wrap gap-1.5">
            {ferramentas.map((f) => (
              <span key={f} className="rounded-full bg-papel-2 px-2.5 py-0.5 text-xs text-cinza">
                {f}
              </span>
            ))}
          </div>
        )}
        {item.texto ? <Markdown texto={item.texto} /> : pensando ? <p className="pulsar text-cinza">Pensando…</p> : null}
        {item.aviso && <p className="mt-2 text-sm text-destaque">{item.aviso}</p>}
      </div>
    </div>
  );
}
