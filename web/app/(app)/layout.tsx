import Link from "next/link";
import { exigirUsuario } from "@/lib/acesso";
import { sair } from "@/app/login/actions";
import { IconeBiblioteca, IconeConversa, IconeInicio, IconeMais } from "@/components/Icones";
import { LinkConversa, LinkNav } from "@/components/LinkNav";
import { Marca } from "@/components/Marca";

export default async function LayoutApp({ children }: LayoutProps<"/">) {
  const { supabase, user } = await exigirUsuario();
  const { data: conversas } = await supabase
    .from("conversas")
    .select("id,titulo")
    .order("atualizado_em", { ascending: false })
    .limit(15);

  return (
    <div className="md:grid md:min-h-screen md:grid-cols-[260px_1fr]">
      <aside className="sticky top-0 z-20 flex flex-col border-b border-linha bg-papel/95 backdrop-blur md:h-screen md:border-r md:border-b-0">
        <div className="flex items-center justify-between px-5 py-4 md:py-6">
          <Link href="/" aria-label="Início">
            <Marca className="text-4xl" />
          </Link>
          <Link
            href="/chat"
            className="flex items-center gap-1.5 rounded-full border border-linha px-3 py-1.5 text-sm transition hover:border-tinta"
          >
            <IconeMais className="size-4" /> Nova
          </Link>
        </div>
        <nav className="flex gap-1 px-3 pb-3 md:flex-col md:pb-0">
          <LinkNav href="/" exato>
            <IconeInicio className="size-5" /> <span className="hidden sm:inline">Início</span>
          </LinkNav>
          <LinkNav href="/chat">
            <IconeConversa className="size-5" /> <span className="hidden sm:inline">Conversar</span>
          </LinkNav>
          <LinkNav href="/biblioteca">
            <IconeBiblioteca className="size-5" /> <span className="hidden sm:inline">Biblioteca</span>
          </LinkNav>
        </nav>
        <div className="mt-6 hidden min-h-0 flex-1 flex-col md:flex">
          <p className="px-5 pb-2 text-xs tracking-wide text-cinza uppercase">Conversas</p>
          <div className="min-h-0 flex-1 overflow-y-auto px-2">
            {conversas?.length ? (
              conversas.map((c) => <LinkConversa key={c.id} id={c.id} titulo={c.titulo} />)
            ) : (
              <p className="px-3 text-sm text-cinza">Nenhuma ainda.</p>
            )}
          </div>
        </div>
        <form action={sair} className="hidden border-t border-linha px-5 py-4 md:block">
          <p className="truncate text-xs text-cinza">{user.email}</p>
          <button className="mt-1 text-sm text-tinta-2 underline-offset-4 hover:underline">Sair</button>
        </form>
      </aside>
      <div className="min-w-0">{children}</div>
    </div>
  );
}
