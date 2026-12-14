import type { Metadata } from "next";
import { FormularioLogin } from "./FormularioLogin";

export const metadata: Metadata = { title: "Entrar" };

const ERROS: Record<string, string> = {
  "sem-acesso": "Este e-mail ainda não tem acesso à Orla.",
  "link-invalido": "O link expirou ou já foi usado. Peça um novo.",
};

export default async function PaginaLogin({ searchParams }: PageProps<"/login">) {
  const { erro } = await searchParams;
  const mensagemErro = typeof erro === "string" ? ERROS[erro] : undefined;

  return (
    <main className="grid min-h-screen md:grid-cols-2">
      <section className="relative hidden overflow-hidden bg-tinta p-12 text-papel md:flex md:flex-col md:justify-between">
        <p className="text-sm tracking-wide text-papel/60">Parceira criativa para designers</p>
        <div>
          <h1 className="font-serifa text-[9rem] leading-[0.85] tracking-tight">
            Or<span className="italic text-destaque">la</span>
          </h1>
          <p className="mt-6 max-w-sm text-lg leading-relaxed text-papel/75">
            Guarda suas referências, pensa junto, faz as perguntas certas. A decisão continua sendo sua.
          </p>
        </div>
        <svg aria-hidden viewBox="0 0 600 80" className="absolute -bottom-2 left-0 w-full text-papel/10" fill="none">
          <path d="M0 40 C 100 10, 200 70, 300 40 S 500 10, 600 40" stroke="currentColor" strokeWidth="2" />
          <path d="M0 60 C 100 30, 200 90, 300 60 S 500 30, 600 60" stroke="currentColor" strokeWidth="2" />
        </svg>
      </section>
      <section className="flex items-center justify-center p-8">
        <div className="w-full max-w-sm">
          <h2 className="font-serifa text-5xl md:hidden">
            Or<span className="italic text-destaque">la</span>
          </h2>
          <h2 className="mt-6 font-serifa text-3xl md:mt-0">Entrar</h2>
          <p className="mt-2 mb-8 text-cinza">Enviamos um link de acesso para o seu e-mail. Sem senha.</p>
          {mensagemErro && (
            <p className="mb-4 rounded-lg bg-destaque-suave px-4 py-3 text-sm text-tinta">{mensagemErro}</p>
          )}
          <FormularioLogin />
        </div>
      </section>
    </main>
  );
}
