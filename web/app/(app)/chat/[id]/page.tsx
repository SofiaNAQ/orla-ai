import { notFound } from "next/navigation";
import { Chat } from "@/components/Chat";
import { exigirUsuario } from "@/lib/acesso";
import { urlsAssinadas } from "@/lib/arquivos";
import { paraExibicao } from "@/lib/orla/exibicao";
import type { MensagemGuardada } from "@/lib/orla/mensagens";

export default async function Conversa({ params }: PageProps<"/chat/[id]">) {
  const { id } = await params;
  const { supabase } = await exigirUsuario();
  if (!/^[0-9a-f-]{36}$/i.test(id)) notFound();
  const { data } = await supabase.from("conversas").select("id,mensagens").eq("id", id).maybeSingle();
  if (!data) notFound();

  const itens = paraExibicao(data.mensagens as MensagemGuardada[]);
  const urls = await urlsAssinadas(
    supabase,
    itens.flatMap((i) => i.anexos?.map((a) => a.caminho) ?? []),
  );
  for (const item of itens) {
    for (const anexo of item.anexos ?? []) anexo.url = urls.get(anexo.caminho ?? "");
  }

  return <Chat key={id} conversaId={id} inicial={itens} />;
}
