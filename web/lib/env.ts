function obrigatoria(nome: string, valor: string | undefined): string {
  if (!valor) {
    throw new Error(`Variável de ambiente ${nome} não configurada. Veja web/.env.example.`);
  }
  return valor;
}

export const env = {
  supabaseUrl: () => obrigatoria("NEXT_PUBLIC_SUPABASE_URL", process.env.NEXT_PUBLIC_SUPABASE_URL),
  supabaseKey: () =>
    obrigatoria("NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY", process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY),
  /** E-mails que podem entrar, separados por vírgula. */
  emailsPermitidos: () =>
    obrigatoria("ALLOWED_EMAILS", process.env.ALLOWED_EMAILS)
      .split(",")
      .map((e) => e.trim().toLowerCase())
      .filter(Boolean),
};
