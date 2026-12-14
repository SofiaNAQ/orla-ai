"use client";

import type { ReactNode } from "react";

export function BotaoConfirmar({ pergunta, children, className }: { pergunta: string; children: ReactNode; className?: string }) {
  return (
    <button
      className={className}
      onClick={(e) => {
        if (!window.confirm(pergunta)) e.preventDefault();
      }}
    >
      {children}
    </button>
  );
}
