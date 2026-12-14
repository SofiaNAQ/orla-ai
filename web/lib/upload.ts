import type { SupabaseClient } from "@supabase/supabase-js";

const BUCKET = "biblioteca";
const LADO_MAXIMO = 1600;
const PDF_MAXIMO = 20 * 1024 * 1024;
const TIPOS_IMAGEM = ["image/jpeg", "image/png", "image/webp", "image/gif"];

export type AnexoEnviado = { caminho: string; media_type: string; nome: string; previa?: string };

export function arquivoAceito(arquivo: File) {
  return TIPOS_IMAGEM.includes(arquivo.type) || arquivo.type === "application/pdf";
}

/** Reduz imagens grandes para no máximo 1600 px (menos custo e envio mais rápido). */
async function prepararImagem(arquivo: File): Promise<{ blob: Blob; tipo: string; ext: string }> {
  const original = { blob: arquivo as Blob, tipo: arquivo.type, ext: arquivo.type.split("/")[1].replace("jpeg", "jpg") };
  if (arquivo.type === "image/gif") return original; // pode ser animado
  const bitmap = await createImageBitmap(arquivo);
  const escala = Math.min(1, LADO_MAXIMO / Math.max(bitmap.width, bitmap.height));
  if (escala === 1 && arquivo.size < 1.5 * 1024 * 1024) {
    bitmap.close();
    return original;
  }
  const canvas = document.createElement("canvas");
  canvas.width = Math.round(bitmap.width * escala);
  canvas.height = Math.round(bitmap.height * escala);
  canvas.getContext("2d")!.drawImage(bitmap, 0, 0, canvas.width, canvas.height);
  bitmap.close();
  const blob = await new Promise<Blob | null>((ok) => canvas.toBlob(ok, "image/webp", 0.88));
  return blob ? { blob, tipo: "image/webp", ext: "webp" } : original;
}

export async function enviarArquivo(supabase: SupabaseClient, userId: string, arquivo: File): Promise<AnexoEnviado> {
  if (!arquivoAceito(arquivo)) throw new Error(`${arquivo.name}: envie imagens (JPG, PNG, WebP, GIF) ou PDF.`);
  let blob: Blob = arquivo;
  let tipo = arquivo.type;
  let ext = "pdf";
  if (arquivo.type === "application/pdf") {
    if (arquivo.size > PDF_MAXIMO) throw new Error(`${arquivo.name}: PDFs de até 20 MB.`);
  } else {
    ({ blob, tipo, ext } = await prepararImagem(arquivo));
  }
  const caminho = `${userId}/${crypto.randomUUID()}.${ext}`;
  const { error } = await supabase.storage.from(BUCKET).upload(caminho, blob, { contentType: tipo });
  if (error) throw new Error(`${arquivo.name}: não foi possível enviar (${error.message}).`);
  return {
    caminho,
    media_type: tipo,
    nome: arquivo.name || `imagem.${ext}`,
    previa: tipo.startsWith("image/") ? URL.createObjectURL(blob) : undefined,
  };
}
