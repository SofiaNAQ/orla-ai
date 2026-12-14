import Link from "next/link";
import { IconeArquivo, IconeLink } from "./Icones";

export type ReferenciaResumo = {
  id: string;
  nome: string;
  tipo: string;
  disciplina: string[];
  paleta: string[];
  arquivo_path: string | null;
  arquivo_tipo: string | null;
  link: string | null;
};

/** Contraste simples: texto claro ou escuro sobre a cor de fundo. */
function textoSobre(hex: string) {
  const n = parseInt(hex.slice(1), 16);
  const [r, g, b] = [(n >> 16) & 255, (n >> 8) & 255, n & 255];
  return 0.299 * r + 0.587 * g + 0.114 * b > 150 ? "#191816" : "#F5F2EC";
}

export function CartaoReferencia({
  referencia: r,
  url,
  quadrado = false,
}: {
  referencia: ReferenciaResumo;
  url?: string;
  quadrado?: boolean;
}) {
  const ehImagem = r.arquivo_tipo?.startsWith("image/") && url;
  const fundo = r.paleta[0] ?? "#ECE7DE";

  return (
    <Link href={`/biblioteca/${r.id}`} className="group mb-4 block break-inside-avoid">
      <div className={`overflow-hidden rounded-lg border border-linha bg-papel-2 ${quadrado ? "aspect-square" : ""}`}>
        {ehImagem ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img
            src={url}
            alt={r.nome}
            loading="lazy"
            className={`w-full transition duration-500 group-hover:scale-[1.03] ${quadrado ? "h-full object-cover" : "h-auto"}`}
          />
        ) : (
          <div
            className={`flex flex-col justify-between p-5 ${quadrado ? "h-full" : "aspect-[4/5]"}`}
            style={{ background: fundo, color: textoSobre(fundo) }}
          >
            {r.link ? <IconeLink className="size-5 opacity-70" /> : <IconeArquivo className="size-5 opacity-70" />}
            <p className="font-serifa text-2xl leading-tight">{r.nome}</p>
          </div>
        )}
      </div>
      <div className="mt-2 px-0.5">
        <p className="truncate text-sm font-medium group-hover:text-destaque">{r.nome}</p>
        <p className="truncate text-xs text-cinza">{[r.tipo, ...r.disciplina.slice(0, 2)].join(" · ")}</p>
      </div>
    </Link>
  );
}
