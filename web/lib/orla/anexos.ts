import { z } from "zod";
import { TIPOS_ACEITOS, type BlocoAnexo } from "./mensagens";

export const AnexoEntrada = z.object({
  caminho: z.string().min(1).max(500),
  media_type: z.enum(TIPOS_ACEITOS),
  nome: z.string().min(1).max(300),
});

/** Converte anexos enviados pelo navegador, garantindo que são da própria pessoa. */
export function paraBlocosAnexo(userId: string, anexos: z.infer<typeof AnexoEntrada>[]): BlocoAnexo[] {
  return anexos.map((a) => {
    if (!a.caminho.startsWith(`${userId}/`)) throw new Error("Anexo de outra pessoa.");
    return { type: "anexo", ...a };
  });
}
