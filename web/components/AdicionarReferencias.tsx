"use client";

import { useRouter } from "next/navigation";
import { useRef, useState } from "react";
import { criarSupabaseNavegador } from "@/lib/supabase/client";
import { arquivoAceito, enviarArquivo } from "@/lib/upload";
import { IconeFechar, IconeMais } from "./Icones";
import { Markdown } from "./Markdown";

type Estado = { fase: "editando" } | { fase: "trabalhando"; etapa: string } | { fase: "pronto"; resposta: string; salvos: number } | { fase: "erro"; mensagem: string };

export function AdicionarReferencias({ abertoInicial = false }: { abertoInicial?: boolean }) {
  const router = useRouter();
  const [aberto, setAberto] = useState(abertoInicial);
  const [arquivos, setArquivos] = useState<File[]>([]);
  const [links, setLinks] = useState("");
  const [nota, setNota] = useState("");
  const [estado, setEstado] = useState<Estado>({ fase: "editando" });
  const seletor = useRef<HTMLInputElement>(null);

  const listaLinks = links
    .split(/\s+/)
    .map((l) => l.trim())
    .filter((l) => /^https?:\/\//.test(l));
  const total = arquivos.length + listaLinks.length;

  function adicionar(lista: FileList | File[]) {
    setArquivos((a) => [...a, ...Array.from(lista).filter(arquivoAceito)].slice(0, 10));
  }

  function reiniciar() {
    setArquivos([]);
    setLinks("");
    setNota("");
    setEstado({ fase: "editando" });
  }

  async function catalogar() {
    if (total === 0) return;
    try {
      setEstado({ fase: "trabalhando", etapa: "Enviando arquivos…" });
      const supabase = criarSupabaseNavegador();
      const { data } = await supabase.auth.getUser();
      if (!data.user) throw new Error("Sua sessão expirou. Entre de novo.");
      const anexos = await Promise.all(arquivos.map((a) => enviarArquivo(supabase, data.user!.id, a)));

      setEstado({
        fase: "trabalhando",
        etapa: `A Orla está olhando ${total} ${total === 1 ? "item" : "itens"}. Pode levar um minuto.`,
      });
      const resposta = await fetch("/api/catalogar", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          anexos: anexos.map(({ caminho, media_type, nome }) => ({ caminho, media_type, nome })),
          links: listaLinks,
          nota,
        }),
      });
      const corpo = await resposta.json();
      if (!resposta.ok) throw new Error(corpo.erro ?? "Algo deu errado.");
      setEstado({ fase: "pronto", resposta: corpo.resposta, salvos: corpo.salvos.length });
      router.refresh();
    } catch (e) {
      setEstado({ fase: "erro", mensagem: (e as Error).message });
    }
  }

  if (!aberto) {
    return (
      <button
        onClick={() => setAberto(true)}
        className="flex items-center gap-2 rounded-full bg-tinta px-5 py-2.5 text-sm text-papel transition hover:bg-tinta-2"
      >
        <IconeMais className="size-4" /> Adicionar
      </button>
    );
  }

  return (
    <div className="fixed inset-0 z-40 flex items-end justify-center bg-tinta/40 p-0 md:items-center md:p-6" role="dialog" aria-modal aria-label="Adicionar referências">
      <div className="max-h-[92dvh] w-full max-w-xl overflow-y-auto rounded-t-2xl bg-papel p-6 shadow-2xl md:rounded-2xl md:p-8">
        <div className="flex items-start justify-between">
          <div>
            <h2 className="font-serifa text-3xl">Adicionar referências</h2>
            <p className="mt-1 text-sm text-cinza">A Orla olha cada item, classifica e guarda na sua biblioteca.</p>
          </div>
          <button
            onClick={() => {
              setAberto(false);
              reiniciar();
            }}
            aria-label="Fechar"
            className="rounded-full p-1.5 hover:bg-papel-2"
          >
            <IconeFechar className="size-5" />
          </button>
        </div>

        {estado.fase === "trabalhando" ? (
          <div className="py-16 text-center">
            <p className="pulsar font-serifa text-2xl">{estado.etapa}</p>
          </div>
        ) : estado.fase === "pronto" ? (
          <div className="mt-6">
            <p className="font-serifa text-2xl">
              {estado.salvos === 0 ? "Nada foi salvo." : `${estado.salvos} ${estado.salvos === 1 ? "item salvo" : "itens salvos"}.`}
            </p>
            {estado.resposta && (
              <div className="mt-3">
                <Markdown texto={estado.resposta} />
              </div>
            )}
            <div className="mt-6 flex gap-2">
              <button onClick={reiniciar} className="rounded-full bg-tinta px-5 py-2.5 text-sm text-papel">
                Adicionar mais
              </button>
              <button
                onClick={() => {
                  setAberto(false);
                  reiniciar();
                }}
                className="rounded-full border border-linha px-5 py-2.5 text-sm"
              >
                Ver biblioteca
              </button>
            </div>
          </div>
        ) : (
          <div className="mt-6 flex flex-col gap-5">
            <div
              onDragOver={(e) => e.preventDefault()}
              onDrop={(e) => {
                e.preventDefault();
                adicionar(e.dataTransfer.files);
              }}
              onClick={() => seletor.current?.click()}
              onPaste={(e) => adicionar(e.clipboardData.files)}
              tabIndex={0}
              onKeyDown={(e) => (e.key === "Enter" || e.key === " ") && seletor.current?.click()}
              className="cursor-pointer rounded-xl border-2 border-dashed border-linha p-8 text-center transition hover:border-tinta"
            >
              <p className="font-serifa text-xl">Arraste imagens ou PDFs</p>
              <p className="mt-1 text-sm text-cinza">ou clique para escolher (até 10)</p>
              <input
                ref={seletor}
                type="file"
                multiple
                accept="image/jpeg,image/png,image/webp,image/gif,application/pdf"
                className="hidden"
                onChange={(e) => {
                  if (e.target.files) adicionar(e.target.files);
                  e.target.value = "";
                }}
              />
            </div>
            {arquivos.length > 0 && (
              <ul className="flex flex-wrap gap-2">
                {arquivos.map((a, i) => (
                  <li key={i} className="flex items-center gap-1.5 rounded-full border border-linha py-1 pr-1.5 pl-3 text-xs">
                    <span className="max-w-48 truncate">{a.name}</span>
                    <button
                      aria-label={`Remover ${a.name}`}
                      onClick={() => setArquivos((l) => l.filter((_, j) => j !== i))}
                      className="rounded-full p-0.5 hover:bg-papel-2"
                    >
                      <IconeFechar className="size-3.5" />
                    </button>
                  </li>
                ))}
              </ul>
            )}
            <label className="flex flex-col gap-1.5 text-sm">
              <span className="text-cinza">Links (um por linha)</span>
              <textarea
                value={links}
                onChange={(e) => setLinks(e.target.value)}
                rows={3}
                placeholder="https://www.behance.net/…"
                className="rounded-lg border border-linha bg-white/60 px-3 py-2 outline-none focus:border-tinta"
              />
            </label>
            <label className="flex flex-col gap-1.5 text-sm">
              <span className="text-cinza">Observação (opcional)</span>
              <input
                value={nota}
                onChange={(e) => setNota(e.target.value)}
                placeholder="Ex.: referências para o projeto da cafeteria"
                className="h-10 rounded-lg border border-linha bg-white/60 px-3 outline-none focus:border-tinta"
              />
            </label>
            {estado.fase === "erro" && <p className="text-sm text-destaque">{estado.mensagem}</p>}
            <button
              onClick={catalogar}
              disabled={total === 0}
              className="h-12 rounded-lg bg-tinta text-papel transition hover:bg-tinta-2 disabled:bg-linha disabled:text-cinza"
            >
              {total === 0 ? "Catalogar com a Orla" : `Catalogar ${total} ${total === 1 ? "item" : "itens"} com a Orla`}
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
