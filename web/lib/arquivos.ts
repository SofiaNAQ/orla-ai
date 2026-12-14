import type { SupabaseClient } from "@supabase/supabase-js";
import { BUCKET } from "@/lib/orla/mensagens";

/** Gera links temporários (1 hora) para arquivos privados do Storage. */
export async function urlsAssinadas(supabase: SupabaseClient, caminhos: (string | null | undefined)[]) {
  const unicos = [...new Set(caminhos.filter((c): c is string => Boolean(c)))];
  const mapa = new Map<string, string>();
  if (unicos.length === 0) return mapa;
  const { data } = await supabase.storage.from(BUCKET).createSignedUrls(unicos, 3600);
  for (const item of data ?? []) {
    if (item.path && item.signedUrl) mapa.set(item.path, item.signedUrl);
  }
  return mapa;
}
