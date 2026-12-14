"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import type { ReactNode } from "react";

export function LinkNav({ href, children, exato = false }: { href: string; children: ReactNode; exato?: boolean }) {
  const caminho = usePathname();
  const ativo = exato ? caminho === href : caminho === href || caminho.startsWith(href + "/");
  return (
    <Link
      href={href}
      aria-current={ativo ? "page" : undefined}
      className={`flex items-center gap-3 rounded-lg px-3 py-2 text-sm transition ${
        ativo ? "bg-tinta text-papel" : "text-tinta-2 hover:bg-papel-2"
      }`}
    >
      {children}
    </Link>
  );
}

export function LinkConversa({ id, titulo }: { id: string; titulo: string }) {
  const caminho = usePathname();
  const ativo = caminho === `/chat/${id}`;
  return (
    <Link
      href={`/chat/${id}`}
      title={titulo}
      className={`block truncate rounded-md px-3 py-1.5 text-sm transition ${
        ativo ? "bg-papel-2 text-tinta" : "text-cinza hover:text-tinta"
      }`}
    >
      {titulo}
    </Link>
  );
}
