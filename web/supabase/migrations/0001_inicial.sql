-- Orla: estrutura inicial do banco (Supabase / Postgres)
-- Cada pessoa só vê e altera os próprios dados (Row Level Security).

-- Junta um array de texto numa string. Marcada como imutável para poder
-- ser usada na coluna gerada de busca.
create or replace function public.orla_juntar(arr text[])
returns text
language sql
immutable
parallel safe
as $$ select coalesce(array_to_string(arr, ' '), '') $$;

-- ---------------------------------------------------------------------------
-- Referências (a biblioteca de cada pessoa)
-- ---------------------------------------------------------------------------
create table public.referencias (
  id             uuid primary key default gen_random_uuid(),
  user_id        uuid not null default auth.uid() references auth.users (id) on delete cascade,
  nome           text not null,
  tipo           text not null,
  disciplina     text[] not null default '{}',
  estilo         text[] not null default '{}',
  mood           text[] not null default '{}',
  setor          text[] not null default '{}',
  tecnicas       text[] not null default '{}',
  paleta         text[] not null default '{}',
  palavras_chave text[] not null default '{}',
  link           text,
  arquivo_path   text,
  arquivo_tipo   text,
  autor          text,
  ano            integer,
  por_que        text,
  resumo         text,
  analise        text,
  status         text not null default 'catalogado',
  criado_em      timestamptz not null default now(),
  atualizado_em  timestamptz not null default now(),
  busca          tsvector generated always as (
    setweight(to_tsvector('portuguese', coalesce(nome, '')), 'A') ||
    setweight(to_tsvector('portuguese',
      public.orla_juntar(palavras_chave) || ' ' ||
      public.orla_juntar(disciplina) || ' ' ||
      public.orla_juntar(estilo) || ' ' ||
      public.orla_juntar(mood) || ' ' ||
      public.orla_juntar(setor) || ' ' ||
      public.orla_juntar(tecnicas) || ' ' ||
      coalesce(tipo, '') || ' ' || coalesce(autor, '')), 'B') ||
    setweight(to_tsvector('portuguese',
      coalesce(por_que, '') || ' ' || coalesce(resumo, '')), 'C') ||
    setweight(to_tsvector('portuguese', coalesce(analise, '')), 'D')
  ) stored
);

create index referencias_user_idx on public.referencias (user_id, criado_em desc);
create index referencias_busca_idx on public.referencias using gin (busca);
create index referencias_disciplina_idx on public.referencias using gin (disciplina);
create index referencias_estilo_idx on public.referencias using gin (estilo);
create index referencias_mood_idx on public.referencias using gin (mood);
create index referencias_setor_idx on public.referencias using gin (setor);
create index referencias_tecnicas_idx on public.referencias using gin (tecnicas);
create index referencias_palavras_idx on public.referencias using gin (palavras_chave);

alter table public.referencias enable row level security;

create policy "referencias: dono lê" on public.referencias
  for select using (auth.uid() = user_id);
create policy "referencias: dono cria" on public.referencias
  for insert with check (auth.uid() = user_id);
create policy "referencias: dono altera" on public.referencias
  for update using (auth.uid() = user_id) with check (auth.uid() = user_id);
create policy "referencias: dono apaga" on public.referencias
  for delete using (auth.uid() = user_id);

-- ---------------------------------------------------------------------------
-- Conversas com a Orla
-- ---------------------------------------------------------------------------
create table public.conversas (
  id            uuid primary key default gen_random_uuid(),
  user_id       uuid not null default auth.uid() references auth.users (id) on delete cascade,
  titulo        text not null default 'Nova conversa',
  mensagens     jsonb not null default '[]'::jsonb,
  criado_em     timestamptz not null default now(),
  atualizado_em timestamptz not null default now()
);

create index conversas_user_idx on public.conversas (user_id, atualizado_em desc);

alter table public.conversas enable row level security;

create policy "conversas: dono lê" on public.conversas
  for select using (auth.uid() = user_id);
create policy "conversas: dono cria" on public.conversas
  for insert with check (auth.uid() = user_id);
create policy "conversas: dono altera" on public.conversas
  for update using (auth.uid() = user_id) with check (auth.uid() = user_id);
create policy "conversas: dono apaga" on public.conversas
  for delete using (auth.uid() = user_id);

-- Atualiza "atualizado_em" automaticamente
create or replace function public.orla_tocar_atualizado()
returns trigger
language plpgsql
as $$
begin
  new.atualizado_em = now();
  return new;
end;
$$;

create trigger referencias_atualizado before update on public.referencias
  for each row execute function public.orla_tocar_atualizado();
create trigger conversas_atualizado before update on public.conversas
  for each row execute function public.orla_tocar_atualizado();

-- ---------------------------------------------------------------------------
-- Arquivos (imagens e PDFs). Bucket privado; cada pessoa usa a pasta com o
-- próprio id: <user_id>/<arquivo>
-- ---------------------------------------------------------------------------
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values (
  'biblioteca', 'biblioteca', false, 52428800,
  array['image/jpeg', 'image/png', 'image/webp', 'image/gif', 'application/pdf']
)
on conflict (id) do nothing;

create policy "arquivos: dono lê" on storage.objects
  for select using (bucket_id = 'biblioteca' and (storage.foldername(name))[1] = auth.uid()::text);
create policy "arquivos: dono envia" on storage.objects
  for insert with check (bucket_id = 'biblioteca' and (storage.foldername(name))[1] = auth.uid()::text);
create policy "arquivos: dono altera" on storage.objects
  for update using (bucket_id = 'biblioteca' and (storage.foldername(name))[1] = auth.uid()::text);
create policy "arquivos: dono apaga" on storage.objects
  for delete using (bucket_id = 'biblioteca' and (storage.foldername(name))[1] = auth.uid()::text);
