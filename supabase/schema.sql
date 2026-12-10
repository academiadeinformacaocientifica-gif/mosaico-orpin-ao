-- ============================================================================
-- Mosaico Angolano — Esquema Completo do Backend & Segurança RLS (Supabase)
-- Notícias + Galeria + Vídeos + Revista + 7 Maravilhas + Documentos + Agendas
-- ============================================================================
-- COPIE E COLE ESTE SCRIPT NO SQL EDITOR DO SEU PROJECTO SUPABASE E CLIQUE EM "RUN".
-- ============================================================================

-- 1. TABELA DE PERFIS DE OPERADORES AUTENTICADOS (Supabase Auth) -------------
-- Utilizadores são criados exclusivamente em: Supabase > Authentication > Users
create table if not exists public.profiles (
  id             uuid primary key references auth.users(id) on delete cascade,
  name           text not null,
  email          text not null,
  role           text not null default 'Editor',
  avatar_url     text,
  created_at     timestamptz not null default now(),
  updated_at     timestamptz not null default now()
);

-- Trigger para sincronizar perfil automaticamente quando um operador é criado em auth.users
create or replace function public.handle_new_user()
returns trigger as $$
begin
  insert into public.profiles (id, name, email, role, avatar_url)
  values (
    new.id,
    coalesce(new.raw_user_meta_data->>'name', new.raw_user_meta_data->>'full_name', split_part(new.email, '@', 1)),
    coalesce(new.email, ''),
    coalesce(new.raw_user_meta_data->>'role', 'Administrador'),
    new.raw_user_meta_data->>'avatar_url'
  )
  on conflict (id) do update set
    email = excluded.email,
    updated_at = now();
  return new;
end;
$$ language plpgsql security definer;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
  after insert or update on auth.users
  for each row execute procedure public.handle_new_user();

-- 2. TABELA DE ARTIGOS / NOTÍCIAS --------------------------------------------
create table if not exists public.articles (
  id             text primary key,
  title          text not null,
  subtitle       text,
  description    text not null,
  full_content   text[],
  category       text not null,
  category_id    text not null,
  author_name    text not null,
  author_role    text not null,
  author_avatar  text,
  source         text,
  date_label     text not null,
  iso_date       date not null,
  read_time      text not null,
  image_url      text not null,
  gallery        text[],
  likes          integer not null default 0,
  comments_count integer not null default 0,
  comments       jsonb not null default '[]'::jsonb,
  is_featured    boolean not null default false,
  is_carousel    boolean not null default false,
  is_published   boolean not null default true,
  tags           text[] not null default '{}',
  created_at     timestamptz not null default now(),
  updated_at     timestamptz not null default now()
);

alter table public.articles add column if not exists is_published boolean not null default true;
alter table public.articles add column if not exists source text;
alter table public.articles add column if not exists likes integer not null default 0;
alter table public.articles add column if not exists comments_count integer not null default 0;
alter table public.articles add column if not exists comments jsonb not null default '[]'::jsonb;
alter table public.articles add column if not exists created_at timestamptz not null default now();
create index if not exists articles_iso_date_idx on public.articles (iso_date desc);
create index if not exists articles_category_id_idx on public.articles (category_id);

-- 3. TABELA DE IMAGENS DA GALERIA (Fotos Oficiais) ---------------------------
create table if not exists public.gallery_items (
  id             text primary key,
  title          text not null,
  category       text not null default 'Diplomacia',
  date_label     text not null default '2026',
  description    text not null default '',
  image_url      text not null,
  is_published   boolean not null default true,
  collection     text,
  images         text[],
  created_at     timestamptz not null default now(),
  updated_at     timestamptz not null default now()
);

do $$ begin
  alter table public.gallery_items alter column id type text;
exception when others then null;
end $$;

alter table public.gallery_items add column if not exists is_published boolean not null default true;
alter table public.gallery_items add column if not exists collection text;
alter table public.gallery_items add column if not exists images text[];

-- 4. TABELA DE VÍDEOS INSTITUCIONAIS E REPORTAGENS ---------------------------
create table if not exists public.video_items (
  id             text primary key,
  title          text not null,
  category       text not null default 'Diplomacia',
  duration       text not null default '10:00',
  date_label     text not null default '2026',
  views          text not null default '1.2mil visualizações',
  description    text not null default '',
  image_url      text not null,
  video_url      text,
  is_published   boolean not null default true,
  created_at     timestamptz not null default now(),
  updated_at     timestamptz not null default now()
);

do $$ begin
  alter table public.video_items alter column id type text;
exception when others then null;
end $$;

alter table public.video_items add column if not exists is_published boolean not null default true;

-- 5. TABELA DE EDIÇÕES DA REVISTA MOSAICO ------------------------------------
create table if not exists public.magazine_editions (
  id             text primary key,
  edition_number integer not null,
  title          text not null,
  theme          text not null default '',
  period         text not null default '',
  year           integer not null default 2026,
  cover_image    text not null,
  pdf_url        text,
  pages_count    integer not null default 48,
  highlights     text[] not null default '{}',
  editorial_note text not null default '',
  is_published   boolean not null default true,
  created_at     timestamptz not null default now(),
  updated_at     timestamptz not null default now()
);

alter table public.magazine_editions add column if not exists is_published boolean not null default true;
create index if not exists idx_magazine_editions_number on public.magazine_editions(edition_number desc);

-- 6. TABELA DAS 7 MARAVILHAS NATURAIS DE ANGOLA ------------------------------
create table if not exists public.natural_wonders (
  id                   text primary key,
  number               integer not null default 1,
  name                 text not null,
  official_title       text not null,
  province             text not null,
  location             text not null default '',
  tagline              text not null default '',
  summary              text not null,
  full_description     text[] not null default '{}',
  geography_and_nature text not null default '',
  how_to_visit         text not null default '',
  image_url            text not null,
  gallery_images       text[] not null default '{}',
  highlights           text[] not null default '{}',
  facts                jsonb not null default '[]'::jsonb,
  is_published         boolean not null default true,
  created_at           timestamptz not null default now(),
  updated_at           timestamptz not null default now()
);

alter table public.natural_wonders add column if not exists is_published boolean not null default true;
create index if not exists idx_natural_wonders_number on public.natural_wonders(number asc);

-- 7. TABELA DE DOCUMENTOS E FORMULÁRIOS CONSULARES ---------------------------
create table if not exists public.consular_documents (
  id                 text primary key,
  title              text not null,
  code               text not null,
  category           text not null default 'vistos',
  category_label     text not null default 'Vistos & Entrada',
  description        text not null default '',
  file_format        text not null default 'PDF',
  file_size          text not null default '300 KB',
  requirements       text[] not null default '{}',
  instructions       text not null default '',
  target_audience    text not null default 'Geral',
  download_file_name text not null,
  badge              text,
  file_url           text,
  is_published       boolean not null default true,
  created_at         timestamptz not null default now(),
  updated_at         timestamptz not null default now()
);

alter table public.consular_documents add column if not exists is_published boolean not null default true;
create index if not exists idx_consular_docs_category on public.consular_documents(category);

-- 8. TABELA DE AGENDA CULTURAL -----------------------------------------------
create table if not exists public.cultural_events (
  id                    text primary key,
  title                 text not null,
  category              text not null default 'Comunidade',
  date_label            text not null,
  time_label            text not null,
  location              text not null,
  city                  text not null default 'Madrid',
  description           text not null default '',
  organizer             text not null default 'Sector Cultural da Embaixada',
  image_url             text,
  registration_required boolean not null default false,
  highlight             boolean not null default false,
  is_published          boolean not null default true,
  created_at            timestamptz not null default now(),
  updated_at            timestamptz not null default now()
);

-- 9. TABELA DE AGENDA MISSÃO DIPLOMÁTICA ------------------------------------
create table if not exists public.diplomatic_events (
  id                    text primary key,
  title                 text not null,
  category              text not null default 'Diplomacia',
  date_label            text not null,
  time_label            text not null,
  location              text not null,
  city                  text not null default 'Madrid',
  description           text not null default '',
  organizer             text not null default 'Embaixada de Angola',
  image_url             text,
  registration_required boolean not null default false,
  status                text not null default 'Agendado',
  is_published          boolean not null default true,
  created_at            timestamptz not null default now(),
  updated_at            timestamptz not null default now()
);

-- ============================================================================
-- 9-0. LIMPEZA DE POLÍTICAS RLS ANTIGAS
-- ============================================================================
-- As políticas RLS somam-se (basta UMA permitir para o acesso ser concedido).
-- Uma política antiga com outro nome — por exemplo de uma versão anterior do
-- portal — poderia continuar a autorizar escritas anónimas e anular as regras
-- deste script. Por isso, todas as políticas das tabelas do portal são
-- removidas aqui e recriadas abaixo, de forma idêntica em cada execução.
-- (Não toca em storage.objects, que pode ter políticas de outros buckets.)
do $$
declare
  r record;
begin
  for r in
    select schemaname, tablename, policyname
    from pg_policies
    where schemaname = 'public'
      and tablename in (
        'profiles', 'articles', 'gallery_items', 'video_items', 'magazine_editions',
        'natural_wonders', 'consular_documents', 'cultural_events', 'diplomatic_events',
        'embassy_info', 'article_comments', 'mosaico_admins',
        'contact_messages', 'newsletter_subscribers'
      )
  loop
    execute format('drop policy if exists %I on %I.%I', r.policyname, r.schemaname, r.tablename);
  end loop;
end $$;

-- ============================================================================
-- 9-A. LISTA DE ADMINISTRADORES AUTORIZADOS
-- ============================================================================
-- Estar autenticado NÃO basta para editar conteúdos: o operador tem de constar
-- desta tabela. Assim, mesmo que alguém crie uma conta pela API pública
-- (auto-registo), não obtém qualquer permissão de escrita.
--
-- A tabela não tem políticas de escrita: só pode ser alterada aqui, no SQL
-- Editor do Supabase (que corre com privilégios de administrador da base).
--
-- Nomes com prefixo "mosaico_" para não colidir com uma tabela admin_users ou
-- função is_admin() que já existam na base de dados (essas ficam intactas).
create table if not exists public.mosaico_admins (
  user_id    uuid primary key references auth.users(id) on delete cascade,
  note       text,
  created_at timestamptz not null default now()
);

alter table public.mosaico_admins enable row level security;

drop policy if exists "Administradores veem o próprio registo" on public.mosaico_admins;
create policy "Administradores veem o próprio registo"
  on public.mosaico_admins for select
  using (user_id = auth.uid());

-- Devolve true apenas se o utilizador da sessão actual for administrador.
-- security definer: consulta mosaico_admins sem depender das políticas RLS.
create or replace function public.mosaico_is_admin()
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select exists (select 1 from public.mosaico_admins where user_id = auth.uid());
$$;

revoke all on function public.mosaico_is_admin() from public;
grant execute on function public.mosaico_is_admin() to anon, authenticated;

-- ---------------------------------------------------------------------------
-- COMO AUTORIZAR UM OPERADOR (correr no SQL Editor depois de criar o utilizador
-- em Authentication > Users). Substitua o e-mail:
--
--   insert into public.mosaico_admins (user_id, note)
--   select id, 'Redacção' from auth.users where email = 'redacao@mosaico.ao'
--   on conflict (user_id) do nothing;
--
-- COMO RETIRAR O ACESSO:
--
--   delete from public.mosaico_admins
--   where user_id = (select id from auth.users where email = 'redacao@mosaico.ao');
-- ---------------------------------------------------------------------------

-- ============================================================================
-- 10. POLÍTICAS DE SEGURANÇA E ACESSO RÍGIDAS (Row Level Security - RLS)
-- ============================================================================
-- Todas as políticas de escrita (e de leitura de rascunhos) exigem mosaico_is_admin().

-- Habilitar RLS em todas as tabelas
alter table public.profiles enable row level security;
alter table public.articles enable row level security;
alter table public.consular_documents enable row level security;
alter table public.gallery_items enable row level security;
alter table public.video_items enable row level security;
alter table public.magazine_editions enable row level security;
alter table public.natural_wonders enable row level security;
alter table public.cultural_events enable row level security;
alter table public.diplomatic_events enable row level security;

-- 10.1 PROFILES (Apenas autenticados)
drop policy if exists "Perfis visíveis apenas por autenticados" on public.profiles;
create policy "Perfis visíveis apenas por autenticados"
  on public.profiles for select
  using (public.mosaico_is_admin());

drop policy if exists "Utilizadores editam próprio perfil" on public.profiles;
create policy "Utilizadores editam próprio perfil"
  on public.profiles for update
  using (auth.uid() = id)
  with check (auth.uid() = id);

-- 10.2 ARTICLES (Leitura de publicados para todos; escrita exclusiva para autenticados)
drop policy if exists "Leitura pública de notícias" on public.articles;
drop policy if exists "Inserção de notícias" on public.articles;
drop policy if exists "Atualização de notícias" on public.articles;
drop policy if exists "Remoção de notícias" on public.articles;
drop policy if exists "Leitura de notícias publicadas ou por autenticados" on public.articles;
drop policy if exists "Inserção de notícias apenas por autenticados" on public.articles;
drop policy if exists "Atualização de notícias apenas por autenticados" on public.articles;
drop policy if exists "Remoção de notícias apenas por autenticados" on public.articles;

create policy "Leitura de notícias publicadas ou por autenticados"
  on public.articles for select
  using (is_published = true or public.mosaico_is_admin());

create policy "Inserção de notícias apenas por autenticados"
  on public.articles for insert
  with check (public.mosaico_is_admin());

create policy "Atualização de notícias apenas por autenticados"
  on public.articles for update
  using (public.mosaico_is_admin())
  with check (public.mosaico_is_admin());

create policy "Remoção de notícias apenas por autenticados"
  on public.articles for delete
  using (public.mosaico_is_admin());

-- 10.3 GALLERY_ITEMS
drop policy if exists "Leitura pública de galeria" on public.gallery_items;
drop policy if exists "Inserção de galeria" on public.gallery_items;
drop policy if exists "Atualização de galeria" on public.gallery_items;
drop policy if exists "Remoção de galeria" on public.gallery_items;
drop policy if exists "Leitura de galeria publicada ou por autenticados" on public.gallery_items;
drop policy if exists "Inserção de galeria apenas por autenticados" on public.gallery_items;
drop policy if exists "Atualização de galeria apenas por autenticados" on public.gallery_items;
drop policy if exists "Remoção de galeria apenas por autenticados" on public.gallery_items;

create policy "Leitura de galeria publicada ou por autenticados"
  on public.gallery_items for select
  using (is_published = true or public.mosaico_is_admin());

create policy "Inserção de galeria apenas por autenticados"
  on public.gallery_items for insert
  with check (public.mosaico_is_admin());

create policy "Atualização de galeria apenas por autenticados"
  on public.gallery_items for update
  using (public.mosaico_is_admin())
  with check (public.mosaico_is_admin());

create policy "Remoção de galeria apenas por autenticados"
  on public.gallery_items for delete
  using (public.mosaico_is_admin());

-- 10.4 VIDEO_ITEMS
drop policy if exists "Leitura pública de vídeos" on public.video_items;
drop policy if exists "Inserção de vídeos" on public.video_items;
drop policy if exists "Atualização de vídeos" on public.video_items;
drop policy if exists "Remoção de vídeos" on public.video_items;
drop policy if exists "Leitura de vídeos publicados ou por autenticados" on public.video_items;
drop policy if exists "Inserção de vídeos apenas por autenticados" on public.video_items;
drop policy if exists "Atualização de vídeos apenas por autenticados" on public.video_items;
drop policy if exists "Remoção de vídeos apenas por autenticados" on public.video_items;

create policy "Leitura de vídeos publicados ou por autenticados"
  on public.video_items for select
  using (is_published = true or public.mosaico_is_admin());

create policy "Inserção de vídeos apenas por autenticados"
  on public.video_items for insert
  with check (public.mosaico_is_admin());

create policy "Atualização de vídeos apenas por autenticados"
  on public.video_items for update
  using (public.mosaico_is_admin())
  with check (public.mosaico_is_admin());

create policy "Remoção de vídeos apenas por autenticados"
  on public.video_items for delete
  using (public.mosaico_is_admin());

-- 10.5 MAGAZINE_EDITIONS
drop policy if exists "Leitura pública de edições" on public.magazine_editions;
drop policy if exists "Inserção de edições" on public.magazine_editions;
drop policy if exists "Atualização de edições" on public.magazine_editions;
drop policy if exists "Remoção de edições" on public.magazine_editions;
drop policy if exists "Leitura de edições publicadas ou por autenticados" on public.magazine_editions;
drop policy if exists "Inserção de edições apenas por autenticados" on public.magazine_editions;
drop policy if exists "Atualização de edições apenas por autenticados" on public.magazine_editions;
drop policy if exists "Remoção de edições apenas por autenticados" on public.magazine_editions;

create policy "Leitura de edições publicadas ou por autenticados"
  on public.magazine_editions for select
  using (is_published = true or public.mosaico_is_admin());

create policy "Inserção de edições apenas por autenticados"
  on public.magazine_editions for insert
  with check (public.mosaico_is_admin());

create policy "Atualização de edições apenas por autenticados"
  on public.magazine_editions for update
  using (public.mosaico_is_admin())
  with check (public.mosaico_is_admin());

create policy "Remoção de edições apenas por autenticados"
  on public.magazine_editions for delete
  using (public.mosaico_is_admin());

-- 10.6 NATURAL_WONDERS
drop policy if exists "Leitura pública de maravilhas" on public.natural_wonders;
drop policy if exists "Inserção de maravilhas" on public.natural_wonders;
drop policy if exists "Atualização de maravilhas" on public.natural_wonders;
drop policy if exists "Remoção de maravilhas" on public.natural_wonders;
drop policy if exists "Leitura de maravilhas publicadas ou por autenticados" on public.natural_wonders;
drop policy if exists "Inserção de maravilhas apenas por autenticados" on public.natural_wonders;
drop policy if exists "Atualização de maravilhas apenas por autenticados" on public.natural_wonders;
drop policy if exists "Remoção de maravilhas apenas por autenticados" on public.natural_wonders;

create policy "Leitura de maravilhas publicadas ou por autenticados"
  on public.natural_wonders for select
  using (is_published = true or public.mosaico_is_admin());

create policy "Inserção de maravilhas apenas por autenticados"
  on public.natural_wonders for insert
  with check (public.mosaico_is_admin());

create policy "Atualização de maravilhas apenas por autenticados"
  on public.natural_wonders for update
  using (public.mosaico_is_admin())
  with check (public.mosaico_is_admin());

create policy "Remoção de maravilhas apenas por autenticados"
  on public.natural_wonders for delete
  using (public.mosaico_is_admin());

-- 10.7 CONSULAR_DOCUMENTS
drop policy if exists "Leitura pública de documentos consulares" on public.consular_documents;
drop policy if exists "Inserção de documentos consulares" on public.consular_documents;
drop policy if exists "Atualização de documentos consulares" on public.consular_documents;
drop policy if exists "Remoção de documentos consulares" on public.consular_documents;
drop policy if exists "Leitura de docs consulares publicados ou por autenticados" on public.consular_documents;
drop policy if exists "Inserção de docs consulares apenas por autenticados" on public.consular_documents;
drop policy if exists "Atualização de docs consulares apenas por autenticados" on public.consular_documents;
drop policy if exists "Remoção de docs consulares apenas por autenticados" on public.consular_documents;

create policy "Leitura de docs consulares publicados ou por autenticados"
  on public.consular_documents for select
  using (is_published = true or public.mosaico_is_admin());

create policy "Inserção de docs consulares apenas por autenticados"
  on public.consular_documents for insert
  with check (public.mosaico_is_admin());

create policy "Atualização de docs consulares apenas por autenticados"
  on public.consular_documents for update
  using (public.mosaico_is_admin())
  with check (public.mosaico_is_admin());

create policy "Remoção de docs consulares apenas por autenticados"
  on public.consular_documents for delete
  using (public.mosaico_is_admin());

-- 10.8 CULTURAL_EVENTS
drop policy if exists "Leitura pública de eventos culturais" on public.cultural_events;
drop policy if exists "Inserção de eventos culturais" on public.cultural_events;
drop policy if exists "Atualização de eventos culturais" on public.cultural_events;
drop policy if exists "Remoção de eventos culturais" on public.cultural_events;
drop policy if exists "Leitura de eventos culturais publicados ou por autenticados" on public.cultural_events;
drop policy if exists "Inserção de eventos culturais apenas por autenticados" on public.cultural_events;
drop policy if exists "Atualização de eventos culturais apenas por autenticados" on public.cultural_events;
drop policy if exists "Remoção de eventos culturais apenas por autenticados" on public.cultural_events;

create policy "Leitura de eventos culturais publicados ou por autenticados"
  on public.cultural_events for select
  using (is_published = true or public.mosaico_is_admin());

create policy "Inserção de eventos culturais apenas por autenticados"
  on public.cultural_events for insert
  with check (public.mosaico_is_admin());

create policy "Atualização de eventos culturais apenas por autenticados"
  on public.cultural_events for update
  using (public.mosaico_is_admin())
  with check (public.mosaico_is_admin());

create policy "Remoção de eventos culturais apenas por autenticados"
  on public.cultural_events for delete
  using (public.mosaico_is_admin());

-- 10.9 DIPLOMATIC_EVENTS
drop policy if exists "Leitura pública de agenda diplomática" on public.diplomatic_events;
drop policy if exists "Inserção de agenda diplomática" on public.diplomatic_events;
drop policy if exists "Atualização de agenda diplomática" on public.diplomatic_events;
drop policy if exists "Remoção de agenda diplomática" on public.diplomatic_events;
drop policy if exists "Leitura de agenda diplomática publicada ou por autenticados" on public.diplomatic_events;
drop policy if exists "Inserção de agenda diplomática apenas por autenticados" on public.diplomatic_events;
drop policy if exists "Atualização de agenda diplomática apenas por autenticados" on public.diplomatic_events;
drop policy if exists "Remoção de agenda diplomática apenas por autenticados" on public.diplomatic_events;

create policy "Leitura de agenda diplomática publicada ou por autenticados"
  on public.diplomatic_events for select
  using (is_published = true or public.mosaico_is_admin());

create policy "Inserção de agenda diplomática apenas por autenticados"
  on public.diplomatic_events for insert
  with check (public.mosaico_is_admin());

create policy "Atualização de agenda diplomática apenas por autenticados"
  on public.diplomatic_events for update
  using (public.mosaico_is_admin())
  with check (public.mosaico_is_admin());

create policy "Remoção de agenda diplomática apenas por autenticados"
  on public.diplomatic_events for delete
  using (public.mosaico_is_admin());

-- ============================================================================
-- 11. STORAGE / BUCKET DE IMAGENS E MULTIMÉDIA COM RLS RESTRITO
-- ============================================================================
insert into storage.buckets (id, name, public)
values ('article-images', 'article-images', true)
on conflict (id) do update set public = true;

drop policy if exists "Leitura pública de imagens de notícias" on storage.objects;
drop policy if exists "Envio de imagens de notícias" on storage.objects;
drop policy if exists "Atualização de imagens de notícias" on storage.objects;
drop policy if exists "Remoção de imagens de notícias" on storage.objects;
drop policy if exists "Leitura pública de imagens" on storage.objects;
drop policy if exists "Envio de imagens apenas por autenticados" on storage.objects;
drop policy if exists "Atualização de imagens apenas por autenticados" on storage.objects;
drop policy if exists "Remoção de imagens apenas por autenticados" on storage.objects;

create policy "Leitura pública de imagens"
  on storage.objects for select
  using (bucket_id = 'article-images');

create policy "Envio de imagens apenas por autenticados"
  on storage.objects for insert
  with check (bucket_id = 'article-images' and public.mosaico_is_admin());

create policy "Atualização de imagens apenas por autenticados"
  on storage.objects for update
  using (bucket_id = 'article-images' and public.mosaico_is_admin())
  with check (bucket_id = 'article-images' and public.mosaico_is_admin());

create policy "Remoção de imagens apenas por autenticados"
  on storage.objects for delete
  using (bucket_id = 'article-images' and public.mosaico_is_admin());

-- ============================================================================
-- 12. COMENTÁRIOS DOS LEITORES COM MODERAÇÃO
-- ============================================================================
-- Qualquer visitante pode ENVIAR um comentário, que entra sempre como
-- 'pendente'. O público só VÊ comentários 'aprovado'. Apenas administradores
-- (mosaico_is_admin) aprovam, rejeitam ou eliminam.

create table if not exists public.article_comments (
  id            uuid primary key default gen_random_uuid(),
  article_id    text not null references public.articles(id) on delete cascade,
  author_name   text not null check (char_length(author_name) between 2 and 60),
  content       text not null check (char_length(content) between 3 and 1000),
  status        text not null default 'pendente'
                check (status in ('pendente', 'aprovado', 'rejeitado')),
  created_at    timestamptz not null default now(),
  moderated_at  timestamptz,
  moderated_by  uuid references auth.users(id) on delete set null
);

-- O trigger é removido antes da migração para que esta possa inserir os
-- comentários antigos já como 'aprovado' (é recriado mais abaixo).
drop trigger if exists article_comments_before_insert on public.article_comments;

create index if not exists article_comments_article_idx
  on public.article_comments (article_id, status, created_at desc);
create index if not exists article_comments_status_idx
  on public.article_comments (status, created_at desc);

alter table public.article_comments enable row level security;

drop policy if exists "Leitura de comentários aprovados ou por administradores" on public.article_comments;
drop policy if exists "Envio de comentários por visitantes" on public.article_comments;
drop policy if exists "Moderação de comentários por administradores" on public.article_comments;
drop policy if exists "Remoção de comentários por administradores" on public.article_comments;

create policy "Leitura de comentários aprovados ou por administradores"
  on public.article_comments for select
  using (status = 'aprovado' or public.mosaico_is_admin());

-- Só é possível comentar notícias publicadas.
create policy "Envio de comentários por visitantes"
  on public.article_comments for insert
  with check (
    status = 'pendente'
    and exists (
      select 1 from public.articles a
      where a.id = article_id and a.is_published = true
    )
  );

create policy "Moderação de comentários por administradores"
  on public.article_comments for update
  using (public.mosaico_is_admin())
  with check (public.mosaico_is_admin());

create policy "Remoção de comentários por administradores"
  on public.article_comments for delete
  using (public.mosaico_is_admin());

-- 12.1 MIGRAÇÃO ÚNICA dos comentários antigos (coluna articles.comments, jsonb)
-- Só migra artigos que ainda não têm nenhum comentário na nova tabela, pelo
-- que correr o script várias vezes não duplica nada.
insert into public.article_comments (article_id, author_name, content, status, created_at, moderated_at)
select
  a.id,
  case
    when char_length(trim(coalesce(c->>'author', ''))) >= 2
      then left(trim(c->>'author'), 60)
    else 'Leitor'
  end,
  left(trim(c->>'content'), 1000),
  'aprovado',
  a.created_at,
  now()
from public.articles a
cross join lateral jsonb_array_elements(
  case when jsonb_typeof(a.comments) = 'array' then a.comments else '[]'::jsonb end
) as c
where char_length(trim(coalesce(c->>'content', ''))) >= 3
  and not exists (select 1 from public.article_comments x where x.article_id = a.id);

-- 12.2 Protecção no servidor: força o estado inicial e trava envios em massa.
create or replace function public.mosaico_comment_before_insert()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  if not public.mosaico_is_admin() then
    new.status := 'pendente';
    new.moderated_at := null;
    new.moderated_by := null;
  end if;
  new.created_at := now();
  new.author_name := trim(new.author_name);
  new.content := trim(new.content);

  -- Limite global anti-spam: no máximo 20 comentários por minuto no portal.
  if (select count(*) from public.article_comments
      where created_at > now() - interval '1 minute') >= 20 then
    raise exception 'Demasiados comentários num curto espaço de tempo. Tente daqui a um minuto.'
      using errcode = 'P0001';
  end if;

  return new;
end;
$$;

create trigger article_comments_before_insert
  before insert on public.article_comments
  for each row execute procedure public.mosaico_comment_before_insert();

-- 12.3 Mantém articles.comments_count igual ao número de comentários aprovados.
create or replace function public.mosaico_refresh_comment_count()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
declare
  target text;
begin
  for target in
    select distinct x from unnest(array[
      case when tg_op in ('INSERT', 'UPDATE') then new.article_id end,
      case when tg_op in ('UPDATE', 'DELETE') then old.article_id end
    ]) as x where x is not null
  loop
    update public.articles
       set comments_count = (
         select count(*) from public.article_comments
         where article_id = target and status = 'aprovado'
       )
     where id = target;
  end loop;
  return null;
end;
$$;

drop trigger if exists article_comments_count on public.article_comments;
create trigger article_comments_count
  after insert or update or delete on public.article_comments
  for each row execute procedure public.mosaico_refresh_comment_count();

-- Acerta os contadores existentes de acordo com os comentários aprovados.
update public.articles a
   set comments_count = (
     select count(*) from public.article_comments c
     where c.article_id = a.id and c.status = 'aprovado'
   );

-- ============================================================================
-- 13. GOSTOS PARTILHADOS NAS NOTÍCIAS
-- ============================================================================
-- Os visitantes não podem editar artigos; esta função altera APENAS o
-- contador de gostos de uma notícia publicada, em +1 ou -1.
create or replace function public.mosaico_like_article(p_article_id text, p_delta integer)
returns integer
language plpgsql
security definer
set search_path = public
as $$
declare
  new_likes integer;
begin
  if p_delta not in (-1, 1) then
    raise exception 'Valor inválido para gosto.' using errcode = '22023';
  end if;

  update public.articles
     set likes = greatest(0, likes + p_delta)
   where id = p_article_id and is_published = true
  returning likes into new_likes;

  return new_likes;
end;
$$;

revoke all on function public.mosaico_like_article(text, integer) from public;
grant execute on function public.mosaico_like_article(text, integer) to anon, authenticated;

-- ============================================================================
-- 14. DADOS INSTITUCIONAIS DA EMBAIXADA (moradas, contactos, horários)
-- ============================================================================
-- Usada pela secção "Dados da Embaixada" do painel e pelo rodapé/página Sobre.
create table if not exists public.embassy_info (
  id                    text primary key,
  name                  text not null,
  jurisdiction          text not null default '',
  chancery_title        text not null default '',
  chancery_subtitle     text,
  address_street        text not null default '',
  address_details       text,
  postal_code           text not null default '',
  city                  text not null default '',
  country               text not null default '',
  phone_primary         text not null default '',
  phone_secondary       text,
  fax                   text,
  email_general         text not null default '',
  email_ambassador      text,
  email_consular        text,
  email_commercial      text,
  office_hours          text not null default '',
  consular_hours        text,
  website               text not null default '',
  institutional_portal  text not null default '',
  google_maps_url       text,
  social_facebook       text,
  social_instagram      text,
  social_youtube        text,
  social_x              text,
  updated_at            timestamptz not null default now()
);

-- Se a tabela já existia com outra estrutura (versões anteriores do portal),
-- acrescenta as colunas que faltam sem tocar nas existentes nem nos dados.
alter table public.embassy_info add column if not exists name                 text;
alter table public.embassy_info add column if not exists jurisdiction         text;
alter table public.embassy_info add column if not exists chancery_title       text;
alter table public.embassy_info add column if not exists chancery_subtitle    text;
alter table public.embassy_info add column if not exists address_street       text;
alter table public.embassy_info add column if not exists address_details      text;
alter table public.embassy_info add column if not exists postal_code          text;
alter table public.embassy_info add column if not exists city                 text;
alter table public.embassy_info add column if not exists country              text;
alter table public.embassy_info add column if not exists phone_primary        text;
alter table public.embassy_info add column if not exists phone_secondary      text;
alter table public.embassy_info add column if not exists fax                  text;
alter table public.embassy_info add column if not exists email_general        text;
alter table public.embassy_info add column if not exists email_ambassador     text;
alter table public.embassy_info add column if not exists email_consular       text;
alter table public.embassy_info add column if not exists email_commercial     text;
alter table public.embassy_info add column if not exists office_hours         text;
alter table public.embassy_info add column if not exists consular_hours       text;
alter table public.embassy_info add column if not exists website              text;
alter table public.embassy_info add column if not exists institutional_portal text;
alter table public.embassy_info add column if not exists google_maps_url      text;
alter table public.embassy_info add column if not exists social_facebook      text;
alter table public.embassy_info add column if not exists social_instagram     text;
alter table public.embassy_info add column if not exists social_youtube       text;
alter table public.embassy_info add column if not exists social_x             text;
alter table public.embassy_info add column if not exists updated_at           timestamptz default now();

alter table public.embassy_info enable row level security;

drop policy if exists "Leitura pública dos dados da embaixada" on public.embassy_info;
drop policy if exists "Inserção de dados da embaixada por administradores" on public.embassy_info;
drop policy if exists "Atualização de dados da embaixada por administradores" on public.embassy_info;
drop policy if exists "Remoção de dados da embaixada por administradores" on public.embassy_info;

create policy "Leitura pública dos dados da embaixada"
  on public.embassy_info for select
  using (true);

create policy "Inserção de dados da embaixada por administradores"
  on public.embassy_info for insert
  with check (public.mosaico_is_admin());

create policy "Atualização de dados da embaixada por administradores"
  on public.embassy_info for update
  using (public.mosaico_is_admin())
  with check (public.mosaico_is_admin());

create policy "Remoção de dados da embaixada por administradores"
  on public.embassy_info for delete
  using (public.mosaico_is_admin());

-- Registo inicial com os dados oficiais por defeito (não altera se já existir).
-- Fica num bloco protegido: se a tabela antiga tiver uma estrutura
-- incompatível (ex.: id noutro formato), o resto do script continua e é
-- apenas mostrado um aviso.
do $$
begin
insert into public.embassy_info (
  id, name, jurisdiction, chancery_title, chancery_subtitle, address_street, address_details,
  postal_code, city, country, phone_primary, phone_secondary, fax, email_general,
  email_ambassador, email_consular, email_commercial, office_hours, consular_hours,
  website, institutional_portal, google_maps_url
) values (
  'embassy_angola_madrid_main',
  'Embaixada da República de Angola no Reino de Espanha e Principado de Andorra',
  'Reino de Espanha e Principado de Andorra',
  'Chancelaria da Embaixada da República de Angola',
  'Missão Diplomática e Consular em Madrid',
  'Calle de Lagasca, nº 88',
  '2ª Planta',
  '28001', 'Madrid', 'Espanha',
  '+34 91 435 61 66', '+34 91 435 64 30', '+34 91 577 90 10',
  'embaixada.espanha@mirex.gov.ao',
  'gabembajador@embajadadeangola.com',
  'consulado@embajadadeangola.com',
  'comercial@embajadadeangola.com',
  'Segunda a sexta-feira, das 09:00 às 14:00 (Fuso horário de Madrid)',
  'Segunda a sexta-feira, das 09:30 às 13:00 (Atendimento ao Público)',
  'https://www.mirex.gov.ao',
  'https://www.governo.gov.ao',
  'https://maps.google.com/?q=Calle+de+Lagasca+88+Madrid+Spain'
)
on conflict (id) do nothing;
exception when others then
  raise notice 'embassy_info: registo inicial não inserido (%). Os dados podem ser gravados pelo painel.', sqlerrm;
end $$;


-- ============================================================================
-- 15. MENSAGENS DO FORMULÁRIO DE CONTACTO (página "Sobre a Embaixada")
-- ============================================================================
-- Os visitantes só podem ENVIAR mensagens (não leem as de ninguém).
-- Apenas administradores (mosaico_is_admin) as leem, tratam e eliminam.

create table if not exists public.contact_messages (
  id            uuid primary key default gen_random_uuid(),
  name          text not null check (char_length(name) between 2 and 100),
  email         text not null check (
                  char_length(email) <= 254
                  and email ~* '^[^@\s]+@[^@\s]+\.[^@\s]+$'
                ),
  subject       text not null default 'Geral'
                check (subject in ('Geral', 'Consular', 'Economico', 'Cultural', 'Imprensa')),
  message       text not null check (char_length(message) between 10 and 2000),
  status        text not null default 'novo'
                check (status in ('novo', 'lido', 'respondido', 'arquivado')),
  created_at    timestamptz not null default now(),
  handled_at    timestamptz,
  handled_by    uuid references auth.users(id) on delete set null
);

create index if not exists contact_messages_status_idx
  on public.contact_messages (status, created_at desc);

alter table public.contact_messages enable row level security;

create policy "Envio de mensagens de contacto por visitantes"
  on public.contact_messages for insert
  with check (status = 'novo' and handled_at is null and handled_by is null);

create policy "Leitura de mensagens de contacto por administradores"
  on public.contact_messages for select
  using (public.mosaico_is_admin());

create policy "Tratamento de mensagens de contacto por administradores"
  on public.contact_messages for update
  using (public.mosaico_is_admin())
  with check (public.mosaico_is_admin());

create policy "Remoção de mensagens de contacto por administradores"
  on public.contact_messages for delete
  using (public.mosaico_is_admin());

-- 15.1 Protecção no servidor: normaliza os dados e trava envios em massa.
create or replace function public.mosaico_contact_before_insert()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  if not public.mosaico_is_admin() then
    new.status := 'novo';
    new.handled_at := null;
    new.handled_by := null;
  end if;
  new.created_at := now();
  new.name := trim(new.name);
  new.email := lower(trim(new.email));
  new.message := trim(new.message);

  -- Limite global anti-spam: no máximo 10 mensagens por minuto no portal.
  if (select count(*) from public.contact_messages
      where created_at > now() - interval '1 minute') >= 10 then
    raise exception 'Demasiadas mensagens num curto espaço de tempo. Tente daqui a um minuto.'
      using errcode = 'P0001';
  end if;

  return new;
end;
$$;

drop trigger if exists contact_messages_before_insert on public.contact_messages;
create trigger contact_messages_before_insert
  before insert on public.contact_messages
  for each row execute procedure public.mosaico_contact_before_insert();


-- ============================================================================
-- 16. SUBSCRITORES DO BOLETIM INFORMATIVO (rodapé)
-- ============================================================================
-- Os visitantes NÃO acedem à tabela: subscrevem através da função
-- mosaico_subscribe_newsletter, que valida o e-mail, regista o consentimento
-- e não revela se o endereço já estava na lista.
-- Apenas administradores leem, cancelam, exportam ou eliminam subscritores.

create table if not exists public.newsletter_subscribers (
  id            uuid primary key default gen_random_uuid(),
  email         text not null unique check (
                  char_length(email) <= 254
                  and email ~* '^[^@\s]+@[^@\s]+\.[^@\s]+$'
                ),
  status        text not null default 'ativo'
                check (status in ('ativo', 'cancelado')),
  consent_at    timestamptz not null default now(),
  source        text not null default 'rodape',
  created_at    timestamptz not null default now(),
  cancelled_at  timestamptz
);

create index if not exists newsletter_subscribers_status_idx
  on public.newsletter_subscribers (status, created_at desc);

alter table public.newsletter_subscribers enable row level security;

create policy "Leitura de subscritores por administradores"
  on public.newsletter_subscribers for select
  using (public.mosaico_is_admin());

create policy "Gestão de subscritores por administradores"
  on public.newsletter_subscribers for update
  using (public.mosaico_is_admin())
  with check (public.mosaico_is_admin());

create policy "Remoção de subscritores por administradores"
  on public.newsletter_subscribers for delete
  using (public.mosaico_is_admin());

-- 16.1 Subscrição pública (com consentimento explícito no formulário).
create or replace function public.mosaico_subscribe_newsletter(p_email text)
returns void
language plpgsql
security definer
set search_path = public
as $$
declare
  clean text := lower(trim(coalesce(p_email, '')));
begin
  if char_length(clean) > 254 or clean !~* '^[^@\s]+@[^@\s]+\.[^@\s]+$' then
    raise exception 'Endereço de e-mail inválido.' using errcode = '22023';
  end if;

  -- Limite global anti-spam: no máximo 20 subscrições por minuto no portal.
  if (select count(*) from public.newsletter_subscribers
      where consent_at > now() - interval '1 minute') >= 20 then
    raise exception 'Demasiadas subscrições num curto espaço de tempo. Tente daqui a um minuto.'
      using errcode = 'P0001';
  end if;

  insert into public.newsletter_subscribers (email, status, consent_at, source)
  values (clean, 'ativo', now(), 'rodape')
  on conflict (email) do update
    set status = 'ativo',
        consent_at = now(),
        cancelled_at = null;
end;
$$;

revoke all on function public.mosaico_subscribe_newsletter(text) from public;
grant execute on function public.mosaico_subscribe_newsletter(text) to anon, authenticated;
