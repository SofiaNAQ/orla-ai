"use client";

import { useActionState } from "react";
import { enviarLink, type EstadoLogin } from "./actions";

export function FormularioLogin() {
  const [estado, acao, enviando] = useActionState<EstadoLogin, FormData>(enviarLink, {});

  if (estado.mensagem) {
    return <p className="text-tinta-2 leading-relaxed">{estado.mensagem}</p>;
  }

  return (
    <form action={acao} className="flex flex-col gap-3">
      <label htmlFor="email" className="text-sm text-cinza">
        Seu e-mail
      </label>
      <input
        id="email"
        name="email"
        type="email"
        required
        autoComplete="email"
        placeholder="voce@estudio.com"
        className="h-12 rounded-lg border border-linha bg-white/60 px-4 text-base outline-none transition focus:border-tinta"
      />
      <button
        type="submit"
        disabled={enviando}
        className="h-12 rounded-lg bg-tinta text-papel font-medium transition hover:bg-tinta-2 disabled:opacity-60"
      >
        {enviando ? "Enviando…" : "Receber link de acesso"}
      </button>
      {estado.erro && <p className="text-sm text-destaque">{estado.erro}</p>}
    </form>
  );
}
