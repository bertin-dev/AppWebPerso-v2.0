-- =============================================================================
-- Formules & tarifs indicatifs affichés sur /services (gérés dans /admin/tarifs)
-- =============================================================================
create table public.pricing_plans (
  id bigint generated always as identity primary key,
  name text not null,                          -- « Site vitrine »
  platform public.platform,                    -- lien vers le devis de cette plateforme (facultatif)
  price_from bigint check (price_from is null or price_from >= 0),  -- « à partir de » ; vide = « sur devis »
  currency text not null default 'FCFA' check (currency in ('FCFA', 'EUR', 'USD')),
  billing text not null default 'once' check (billing in ('once', 'monthly')),
  delivery text,                               -- délai indicatif : « 2 à 3 semaines »
  description text,
  features text[] not null default '{}',       -- ce qui est inclus (une ligne par élément)
  highlighted boolean not null default false,  -- mise en avant (« le plus demandé »)
  sort_order int not null default 0,
  published boolean not null default false,
  created_at timestamptz not null default now()
);
alter table public.pricing_plans enable row level security;
create policy "public read" on public.pricing_plans for select to anon, authenticated using (published);
create policy "admin all" on public.pricing_plans for all to authenticated
  using ((select public.is_admin())) with check ((select public.is_admin()));

-- Trois brouillons NON publiés, à compléter (prix, délais) puis publier depuis l'admin
insert into public.pricing_plans (name, platform, billing, description, features, sort_order, highlighted) values
  ('Site vitrine', 'web', 'once',
   'Un site professionnel rapide et bien référencé pour présenter votre activité.',
   array['Jusqu''à 5 pages, design sur mesure', 'Adapté au mobile', 'Formulaire de contact', 'Référencement Google de base', 'Mise en ligne et nom de domaine'],
   1, false),
  ('Application mobile', 'mobile', 'once',
   'Une application iOS et Android (Flutter ou React Native) connectée à votre back-office.',
   array['iOS et Android', 'Maquettes et parcours utilisateur', 'API et espace d''administration', 'Paiement mobile (Mobile Money, carte)', 'Publication sur les stores'],
   2, true),
  ('Maintenance mensuelle', null, 'monthly',
   'Votre application suivie, sécurisée et améliorée chaque mois.',
   array['Mises à jour et sauvegardes', 'Correctifs prioritaires', 'Petites évolutions incluses', 'Suivi des performances', 'Support par e-mail et WhatsApp'],
   3, false);
