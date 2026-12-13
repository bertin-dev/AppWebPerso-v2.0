-- =============================================================================
-- Cartes de visite : conçues dans /admin/cartes, téléchargeables sur /carte,
-- l'accueil et la page À propos (PNG, PDF recto-verso, planche A4, vCard).
-- =============================================================================
create table public.business_cards (
  id bigint generated always as identity primary key,
  label text not null default 'Carte principale',        -- nom interne
  template text not null default 'prestige'
    check (template in ('prestige', 'corporate', 'tech', 'violet', 'nuit', 'eclat', 'minimal', 'bande', 'portrait')),
  full_name text not null,
  job_title text,
  tagline text,                                           -- phrase d'accroche (verso)
  phone text,
  email text,
  website text,
  location text,
  linkedin text,                                          -- identifiant ou URL (facultatif)
  github text,
  accent text not null default '#2487c7' check (accent ~ '^#[0-9a-fA-F]{6}$'),
  show_photo boolean not null default false,
  photo_url text,                                         -- vide = portrait de la page À propos
  show_qr boolean not null default true,
  qr_target text not null default 'carte' check (qr_target in ('carte', 'site', 'vcard')),
  -- Modèles Prestige, Corporate, Tech et Violet
  job_subtitle text,                                      -- 2e ligne du titre : « Web & Mobile »
  motto text,                                             -- slogan du recto
  experience_badge text,                                  -- « 10 ans d'expérience »
  expertise_title text,                                   -- « Mes expertises »
  expertises text[] not null default '{}',
  tech_stack text[] not null default '{}',                -- logos (modèle Tech)
  logo_url text,                                          -- vide = monogramme dessiné
  phone_whatsapp boolean not null default true,
  published boolean not null default false,
  featured boolean not null default false,                -- celle affichée sur l'accueil et À propos
  downloads int not null default 0,
  sort_order int not null default 0,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- Une seule carte mise en avant
create unique index business_cards_one_featured on public.business_cards (featured) where featured;

alter table public.business_cards enable row level security;
create policy "public read" on public.business_cards for select to anon, authenticated using (published);
create policy "admin all" on public.business_cards for all to authenticated
  using ((select public.is_admin())) with check ((select public.is_admin()));

-- Compteur de téléchargements (appelé sans session : seules les cartes publiées comptent)
create or replace function public.increment_card_download(card_id bigint)
returns void
language sql
security definer
set search_path = ''
as $$
  update public.business_cards set downloads = downloads + 1 where id = card_id and published;
$$;
revoke all on function public.increment_card_download(bigint) from public;
grant execute on function public.increment_card_download(bigint) to anon, authenticated;

-- Une première carte en brouillon, à vérifier puis publier depuis l'admin
insert into public.business_cards (
  label, template, full_name, job_title, job_subtitle, motto, experience_badge, tagline,
  expertise_title, expertises, tech_stack, phone, email, website, location, linkedin, github, accent, featured)
values (
  'Carte principale', 'prestige', 'Bertin MOUNOK', 'Développeur Full Stack', 'Web & Mobile',
  'Construire ensemble des solutions digitales innovantes', '10 ans d''expérience',
  'Votre partenaire pour une transformation digitale réussie',
  'Mes expertises',
  array['Développement Web & Mobile', 'ASP.NET Core / C#', 'Flutter / Dart', 'PHP / Laravel', 'React Native / Node.js', 'Intégration de systèmes', 'DevOps'],
  array['Flutter', '.NET', 'PHP', 'React', 'Node.js', 'Laravel', 'DevOps'],
  '+237 694 04 89 25', 'bertin.dev@outlook.fr', 'bertin-mounok.com', 'Yaoundé, Cameroun',
  'bertin-mounok', 'bertin-dev', '#d4a437', true);
