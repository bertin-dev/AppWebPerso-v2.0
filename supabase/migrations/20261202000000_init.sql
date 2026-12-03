-- =============================================================================
-- Portfolio Bertin Mounok — schéma initial (migration depuis MySQL legacy)
-- Principes :
--   * lecture publique uniquement du contenu publié (RLS) ;
--   * écritures publiques (contact, commentaires, devis, newsletter) faites
--     côté serveur avec la clé service_role, après validation — jamais en direct ;
--   * administration : utilisateurs listés dans public.admin_users (RLS).
-- =============================================================================

create extension if not exists citext;

-- ---------------------------------------------------------------------------
-- Administration
-- ---------------------------------------------------------------------------
create table public.admin_users (
  user_id uuid primary key references auth.users (id) on delete cascade,
  created_at timestamptz not null default now()
);
alter table public.admin_users enable row level security;

create or replace function public.is_admin()
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select exists (select 1 from public.admin_users where user_id = (select auth.uid()));
$$;
revoke all on function public.is_admin() from public;
grant execute on function public.is_admin() to anon, authenticated;

create policy "admin_users: lecture par soi-même" on public.admin_users
  for select to authenticated using (user_id = (select auth.uid()));

-- updated_at automatique
create or replace function public.touch_updated_at()
returns trigger
language plpgsql
set search_path = ''
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

-- ---------------------------------------------------------------------------
-- Portfolio (ancienne table `body`)
-- ---------------------------------------------------------------------------
create type public.project_kind as enum ('entreprise', 'freelance');
create type public.platform as enum ('web', 'mobile', 'windows');

create table public.projects (
  id bigint generated always as identity primary key,
  slug text not null unique,
  title text not null,                     -- app_dev
  kind public.project_kind not null,       -- statut / type_service
  platform public.platform not null,       -- type_app
  started_on date,                         -- annee
  company text,                            -- entreprise / nom_entite
  client_type text,                        -- entite (Particulier, Entreprise…)
  activity text,                           -- activite
  city text,
  position text,                           -- poste_occupe
  department text,                         -- section
  description text not null default '',    -- travaux_effectue (Markdown)
  features text[] not null default '{}',   -- fonctionnalites
  languages text,
  frameworks text,
  tools text,
  ide text,
  dbms text,
  analysis_method text,
  architecture text,
  deployment text,
  size_mb numeric,
  url text,
  source_url text,
  published boolean not null default true,
  sort_order int not null default 0,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create index projects_published_idx on public.projects (published, started_on desc);
create trigger projects_touch before update on public.projects
  for each row execute function public.touch_updated_at();

create table public.project_images (
  id bigint generated always as identity primary key,
  project_id bigint not null references public.projects (id) on delete cascade,
  path text not null,                      -- chemin dans le bucket `media`
  alt text,
  sort_order int not null default 0
);
create index project_images_project_idx on public.project_images (project_id, sort_order);

-- ---------------------------------------------------------------------------
-- Blog (anciennes tables `sujets`, `categorie`, `comments`, `feedback_comments`)
-- ---------------------------------------------------------------------------
create table public.post_categories (
  id bigint generated always as identity primary key,
  name text not null,
  slug text not null unique
);

create table public.posts (
  id bigint generated always as identity primary key,
  slug text not null unique,
  title text not null,
  excerpt text,
  content text not null default '',        -- Markdown
  cover_path text,                         -- chemin dans le bucket `media`
  keywords text[] not null default '{}',
  category_id bigint references public.post_categories (id) on delete set null,
  published boolean not null default false,
  published_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create index posts_published_idx on public.posts (published, published_at desc);
create trigger posts_touch before update on public.posts
  for each row execute function public.touch_updated_at();

create type public.comment_status as enum ('pending', 'approved', 'rejected', 'spam');

create table public.comments (
  id bigint generated always as identity primary key,
  post_id bigint not null references public.posts (id) on delete cascade,
  parent_id bigint references public.comments (id) on delete cascade,
  author_name text not null check (char_length(author_name) between 2 and 80),
  author_email citext,                     -- jamais exposé publiquement
  content text not null check (char_length(content) between 2 and 3000),
  status public.comment_status not null default 'pending',
  is_admin_reply boolean not null default false,
  created_at timestamptz not null default now()
);
create index comments_post_idx on public.comments (post_id, status, created_at);

-- Vue publique : pas d'e-mail
create view public.public_comments
with (security_invoker = true) as
  select id, post_id, parent_id, author_name, content, is_admin_reply, created_at
  from public.comments
  where status = 'approved';

-- ---------------------------------------------------------------------------
-- Accueil / À propos (anciennes tables `images`, `agenda`, `projets_encours`)
-- ---------------------------------------------------------------------------
create table public.media (
  id bigint generated always as identity primary key,
  page text not null check (page in ('home', 'about')),
  placement text not null check (placement in ('hero', 'top', 'middle', 'bottom', 'footer')),
  path text not null,
  title text,
  description text,
  sort_order int not null default 0,
  created_at timestamptz not null default now()
);

create table public.agenda_items (
  id bigint generated always as identity primary key,
  label text not null,
  starts_at timestamptz not null,
  ends_at timestamptz not null,
  created_at timestamptz not null default now(),
  check (ends_at >= starts_at)
);

create table public.ongoing_projects (
  id bigint generated always as identity primary key,
  title text not null,
  description text not null default '',
  published boolean not null default true,
  created_at timestamptz not null default now()
);

-- ---------------------------------------------------------------------------
-- Services & catalogue de devis
-- ---------------------------------------------------------------------------
create table public.services (
  id bigint generated always as identity primary key,
  platform public.platform not null unique,
  title text not null,
  description text not null default '',
  technology text,                         -- outils_technique.description
  technology_version text,
  sort_order int not null default 0
);

create table public.quote_module_categories (
  id bigint generated always as identity primary key,
  name text not null,
  sort_order int not null default 0
);

create table public.quote_modules (
  id bigint generated always as identity primary key,
  category_id bigint not null references public.quote_module_categories (id) on delete cascade,
  title text not null,
  description text not null default '',
  indicative_price int,                    -- FCFA, visible seulement dans /admin
  active boolean not null default true,
  created_at timestamptz not null default now()
);

create table public.quote_module_platforms (
  module_id bigint not null references public.quote_modules (id) on delete cascade,
  platform public.platform not null,
  primary key (module_id, platform)
);

create table public.solution_categories (
  id bigint generated always as identity primary key,
  name text not null,
  description text,
  sort_order int not null default 0
);

create table public.solutions (
  id bigint generated always as identity primary key,
  category_id bigint not null references public.solution_categories (id) on delete cascade,
  title text not null,
  summary text,
  sort_order int not null default 0
);

-- ---------------------------------------------------------------------------
-- Demandes entrantes (écrites uniquement côté serveur)
-- ---------------------------------------------------------------------------
create type public.inbox_status as enum ('new', 'read', 'answered', 'archived', 'spam');

create table public.contact_messages (
  id bigint generated always as identity primary key,
  name text not null,
  email citext not null,
  subject text,
  message text not null,
  status public.inbox_status not null default 'new',
  created_at timestamptz not null default now()
);

create table public.quote_requests (
  id bigint generated always as identity primary key,
  platform public.platform not null,
  name text not null,
  email citext not null,
  phone text,
  company text,
  budget text,
  deadline text,
  message text not null,
  status public.inbox_status not null default 'new',
  created_at timestamptz not null default now()
);

create table public.quote_request_items (
  request_id bigint not null references public.quote_requests (id) on delete cascade,
  module_id bigint not null references public.quote_modules (id) on delete restrict,
  primary key (request_id, module_id)
);

create table public.newsletter_subscribers (
  id bigint generated always as identity primary key,
  email citext not null unique,
  created_at timestamptz not null default now()
);

-- Anti-abus simple pour les formulaires publics (clé = hash IP + action)
create table public.rate_limits (
  key text not null,
  created_at timestamptz not null default now()
);
create index rate_limits_key_idx on public.rate_limits (key, created_at);

-- ---------------------------------------------------------------------------
-- RLS
-- ---------------------------------------------------------------------------
alter table public.projects enable row level security;
alter table public.project_images enable row level security;
alter table public.post_categories enable row level security;
alter table public.posts enable row level security;
alter table public.comments enable row level security;
alter table public.media enable row level security;
alter table public.agenda_items enable row level security;
alter table public.ongoing_projects enable row level security;
alter table public.services enable row level security;
alter table public.quote_module_categories enable row level security;
alter table public.quote_modules enable row level security;
alter table public.quote_module_platforms enable row level security;
alter table public.solution_categories enable row level security;
alter table public.solutions enable row level security;
alter table public.contact_messages enable row level security;
alter table public.quote_requests enable row level security;
alter table public.quote_request_items enable row level security;
alter table public.newsletter_subscribers enable row level security;
alter table public.rate_limits enable row level security;

-- Lecture publique du contenu publié
create policy "public read" on public.projects for select to anon, authenticated using (published);
create policy "public read" on public.project_images for select to anon, authenticated
  using (exists (select 1 from public.projects p where p.id = project_id and p.published));
create policy "public read" on public.post_categories for select to anon, authenticated using (true);
create policy "public read" on public.posts for select to anon, authenticated
  using (published and published_at <= now());
create policy "public read" on public.comments for select to anon, authenticated using (status = 'approved');
create policy "public read" on public.media for select to anon, authenticated using (true);
create policy "public read" on public.agenda_items for select to anon, authenticated using (true);
create policy "public read" on public.ongoing_projects for select to anon, authenticated using (published);
create policy "public read" on public.services for select to anon, authenticated using (true);
create policy "public read" on public.quote_module_categories for select to anon, authenticated using (true);
create policy "public read" on public.quote_modules for select to anon, authenticated using (active);
create policy "public read" on public.quote_module_platforms for select to anon, authenticated using (true);
create policy "public read" on public.solution_categories for select to anon, authenticated using (true);
create policy "public read" on public.solutions for select to anon, authenticated using (true);

-- Accès complet pour les administrateurs
do $$
declare t text;
begin
  foreach t in array array[
    'projects','project_images','post_categories','posts','comments','media',
    'agenda_items','ongoing_projects','services','quote_module_categories',
    'quote_modules','quote_module_platforms','solution_categories','solutions',
    'contact_messages','quote_requests','quote_request_items','newsletter_subscribers'
  ] loop
    execute format(
      'create policy "admin all" on public.%I for all to authenticated using ((select public.is_admin())) with check ((select public.is_admin()))',
      t);
  end loop;
end $$;

-- La colonne indicative_price ne doit pas fuiter : on retire le droit de lecture
-- colonne par colonne pour anon, et on expose le reste.
revoke select on public.quote_modules from anon;
grant select (id, category_id, title, description, active, created_at) on public.quote_modules to anon;

-- ---------------------------------------------------------------------------
-- Stockage : bucket public `media` (lecture libre, écriture admin)
-- ---------------------------------------------------------------------------
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('media', 'media', true, 5242880, array['image/jpeg','image/png','image/webp','image/gif','image/svg+xml'])
on conflict (id) do nothing;

create policy "media: admin insert" on storage.objects for insert to authenticated
  with check (bucket_id = 'media' and (select public.is_admin()));
create policy "media: admin update" on storage.objects for update to authenticated
  using (bucket_id = 'media' and (select public.is_admin()));
create policy "media: admin delete" on storage.objects for delete to authenticated
  using (bucket_id = 'media' and (select public.is_admin()));
