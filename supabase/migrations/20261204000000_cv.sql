-- =============================================================================
-- Contenu du CV géré depuis /admin : profil, expériences, missions,
-- compétences, formation, certifications.
-- Lecture publique, écriture réservée aux administrateurs (is_admin()).
-- Les données initiales sont dans supabase/seed-cv.sql (généré par `npm run seed:cv`).
-- =============================================================================

create table public.profile (
  id int primary key default 1 check (id = 1),          -- une seule ligne
  full_name text not null,
  headline text not null,
  years_experience int not null default 0,
  summary text not null default '',
  languages jsonb not null default '[]',                -- [{ "name": "Français", "level": "Courant" }]
  award_label text,
  award_year text,
  award_project text,
  available boolean not null default true,
  client_countries text[] not null default '{}',
  updated_at timestamptz not null default now()
);

create table public.experiences (
  id bigint generated always as identity primary key,
  role text not null,
  company text not null,
  place text,
  period text not null,                                 -- libellé affiché : « Févr. 2022 — aujourd'hui »
  started_on date,                                      -- pour le tri
  summary text,
  stack text[] not null default '{}',
  url text,
  sort_order int not null default 0,
  published boolean not null default true,
  created_at timestamptz not null default now()
);

-- Missions : rattachées à une expérience (projets en entreprise) ou libres (freelance / remote)
create table public.missions (
  id bigint generated always as identity primary key,
  experience_id bigint references public.experiences (id) on delete cascade,
  name text not null,
  role text,                                            -- rôle tenu sur le projet
  period text,
  location text,
  text text not null default '',
  stack text[] not null default '{}',
  platforms text[] not null default '{}',
  achievements text[] not null default '{}',            -- réalisations (une par élément)
  url text,
  outcome text,                                         -- résultat / livraison
  badge text,
  sort_order int not null default 0,
  published boolean not null default true,
  created_at timestamptz not null default now()
);
create index missions_experience_idx on public.missions (experience_id);

create table public.skill_groups (
  id bigint generated always as identity primary key,
  title text not null,
  kind text not null default 'stack' check (kind in ('stack', 'tools', 'badges')),
  sort_order int not null default 0
);

create table public.skills (
  id bigint generated always as identity primary key,
  group_id bigint not null references public.skill_groups (id) on delete cascade,
  name text not null,
  note text,
  si text,                                              -- identifiant simple-icons (ex. « react »)
  icon_svg text,                                        -- tracé SVG du logo (rempli depuis simple-icons)
  icon_hex text,                                        -- couleur du logo, sans #
  icon_path text,                                       -- image : /img/... (public) ou chemin du bucket media
  sort_order int not null default 0
);
create index skills_group_idx on public.skills (group_id);

create table public.education (
  id bigint generated always as identity primary key,
  years text not null,
  title text not null,
  school text not null,
  note text,
  sort_order int not null default 0
);

create table public.certifications (
  id bigint generated always as identity primary key,
  title text not null,
  issuer text not null,
  year text,
  text text,
  url text,
  sort_order int not null default 0
);

create trigger profile_touch before update on public.profile
  for each row execute function public.touch_updated_at();

-- ---------------------------------------------------------------------------
-- Sécurité
-- ---------------------------------------------------------------------------
alter table public.profile enable row level security;
alter table public.experiences enable row level security;
alter table public.missions enable row level security;
alter table public.skill_groups enable row level security;
alter table public.skills enable row level security;
alter table public.education enable row level security;
alter table public.certifications enable row level security;

create policy "public read" on public.profile for select to anon, authenticated using (true);
create policy "public read" on public.experiences for select to anon, authenticated using (published);
create policy "public read" on public.missions for select to anon, authenticated using (published);
create policy "public read" on public.skill_groups for select to anon, authenticated using (true);
create policy "public read" on public.skills for select to anon, authenticated using (true);
create policy "public read" on public.education for select to anon, authenticated using (true);
create policy "public read" on public.certifications for select to anon, authenticated using (true);

do $$
declare t text;
begin
  foreach t in array array['profile','experiences','missions','skill_groups','skills','education','certifications'] loop
    execute format(
      'create policy "admin all" on public.%I for all to authenticated using ((select public.is_admin())) with check ((select public.is_admin()))',
      t);
  end loop;
end $$;
