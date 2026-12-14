import type { Metadata } from "next";
import { Chat } from "@/components/Chat";
import { exigirUsuario } from "@/lib/acesso";
import { ATALHOS, type ChaveAtalho } from "@/lib/atalhos";

export const metadata: Metadata = { title: "Conversar" };

export default async function NovaConversa({ searchParams }: PageProps<"/chat">) {
  const { supabase } = await exigirUsuario();
  const { p, ref } = await searchParams;

  let textoInicial = typeof p === "string" && p in ATALHOS ? ATALHOS[p as ChaveAtalho].texto : "";
  if (typeof ref === "string") {
    const { data } = await supabase.from("referencias").select("id,nome").eq("id", ref).maybeSingle();
    if (data) textoInicial = `Quero conversar sobre a referência "${data.nome}" (id ${data.id}) da minha biblioteca. `;
  }

  return <Chat key={`${p ?? ""}-${ref ?? ""}`} inicial={[]} textoInicial={textoInicial} />;
}
