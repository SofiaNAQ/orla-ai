"use client";

import { createBrowserClient } from "@supabase/ssr";

/** Cliente do Supabase para o navegador (envio de arquivos). */
export function criarSupabaseNavegador() {
  return createBrowserClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY!,
  );
}
