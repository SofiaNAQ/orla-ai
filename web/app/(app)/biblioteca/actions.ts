"use server";

import { redirect } from "next/navigation";
import { exigirUsuario } from "@/lib/acesso";

/**
 * Tira a referência da biblioteca. O arquivo continua no Storage porque
 * conversas antigas podem usá-lo (e o histórico delas precisa ficar igual).
 */
export async function excluirReferencia(id: string) {
  const { supabase } = await exigirUsuario();
  await supabase.from("referencias").delete().eq("id", id);
  redirect("/biblioteca");
}
