/** Passa uma palavra para o singular (o dicionário do Postgres não reduz bem plurais). */
function singular(palavra: string): string {
  const w = palavra.toLowerCase();
  if (w.length <= 3) return w;
  if (w.endsWith("ns")) return w.slice(0, -2) + "m"; // embalagens -> embalagem
  if (/(ões|ães)$/.test(w)) return w.slice(0, -3) + "ão"; // ilustrações -> ilustração
  if (/(zes|res)$/.test(w)) return w.slice(0, -2); // cartazes -> cartaz
  if (/[aeiou]is$/.test(w)) return w.slice(0, -2) + "l"; // editoriais -> editorial
  if (w.endsWith("s") && !w.endsWith("ss")) return w.slice(0, -1); // minimalistas -> minimalista
  return w;
}

/**
 * Monta uma consulta para to_tsquery('portuguese', ...): cada palavra no
 * singular e como prefixo, para "embalagem" achar também "embalagens".
 * "e": todas as palavras; "ou": qualquer uma. Devolve null se não sobrar nada.
 */
export function consultaDeBusca(texto: string, modo: "e" | "ou" = "e"): string | null {
  const palavras = texto
    .toLowerCase()
    .split(/[^\p{L}\p{N}]+/u)
    .filter((p) => p.length >= 2)
    .map((p) => `${singular(p)}:*`);
  return palavras.length ? palavras.join(modo === "e" ? " & " : " | ") : null;
}
