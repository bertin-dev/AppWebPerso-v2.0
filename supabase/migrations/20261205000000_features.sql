-- =============================================================================
-- Témoignages clients, études de cas et SEO des projets, lectures des articles,
-- historique des envois de newsletter.
-- =============================================================================

-- ---------------------------------------------------------------------------
-- Témoignages (saisis dans /admin ou proposés par les visiteurs, puis modérés)
-- ---------------------------------------------------------------------------
create table public.testimonials (
  id bigint generated always as identity primary key,
  author text not null,
  role text,                                 -- fonction
  company text,
  project text,                              -- projet concerné
  content text not null,
  rating smallint not null default 5 check (rating between 1 and 5),
  email citext,                              -- jamais affiché (contact en cas de question)
  published boolean not null default false,
  sort_order int not null default 0,
  created_at timestamptz not null default now()
);
alter table public.testimonials enable row level security;
create policy "public read" on public.testimonials for select to anon, authenticated using (published);
create policy "admin all" on public.testimonials for all to authenticated
  using ((select public.is_admin())) with check ((select public.is_admin()));
-- L'e-mail ne doit pas être lisible publiquement
revoke select on public.testimonials from anon;
grant select (id, author, role, company, project, content, rating, published, sort_order, created_at) on public.testimonials to anon;

-- ---------------------------------------------------------------------------
-- Projets : étude de cas + référencement
-- ---------------------------------------------------------------------------
alter table public.projects
  add column challenge text,                 -- le problème / le contexte
  add column solution text,                  -- ce qui a été mis en place
  add column results text,                   -- résultats (une ligne par résultat)
  add column seo_title text,
  add column seo_description text;

-- ---------------------------------------------------------------------------
-- Articles : nombre de lectures
-- ---------------------------------------------------------------------------
alter table public.posts add column views int not null default 0;

create or replace function public.increment_post_view(post_slug text)
returns void
language sql
security definer
set search_path = ''
as $$
  update public.posts set views = views + 1 where slug = post_slug and published;
$$;
revoke all on function public.increment_post_view(text) from public;
grant execute on function public.increment_post_view(text) to anon, authenticated;

-- ---------------------------------------------------------------------------
-- Newsletter : historique des envois
-- ---------------------------------------------------------------------------
create table public.newsletter_campaigns (
  id bigint generated always as identity primary key,
  subject text not null,
  body text not null,
  recipients int not null default 0,
  failed int not null default 0,
  sent_at timestamptz not null default now()
);
alter table public.newsletter_campaigns enable row level security;
create policy "admin all" on public.newsletter_campaigns for all to authenticated
  using ((select public.is_admin())) with check ((select public.is_admin()));
