# Portfolio Bertin Mounok — Next.js + Supabase

Refonte du portfolio PHP (conservé dans [`legacy/`](legacy/) pour référence) en **Next.js 16** (App Router, Cache Components), hébergé sur **Vercel**, avec **Supabase** (Postgres, Auth, Storage) comme back-end.

- Site public : accueil, portfolio, blog (commentaires modérés), services + demande de devis, compétences, culture, à propos, contact.
- Administration (`/admin`) : projets et images, articles, modération des commentaires, messages, demandes de devis, accueil (images, agenda, projets en cours), catalogue des services, newsletter (export CSV).
- Statistiques de visite : Vercel Analytics.

> Aucun Docker n'est nécessaire : on travaille directement avec un projet Supabase hébergé.

## Structure

| Dossier | Rôle |
| --- | --- |
| `src/app/(site)` | Pages publiques |
| `src/app/admin` | Espace d'administration (protégé par `src/proxy.ts` + vérification `is_admin()`) |
| `src/lib/data.ts` | Lectures publiques mises en cache (`"use cache"` + tags invalidés par l'admin) |
| `src/content` | Contenus statiques extraits de l'ancien site (culture, à propos) |
| `supabase/migrations` | Schéma SQL, RLS, bucket `media` |
| `supabase/seed.sql` | Contenu public migré depuis l'ancienne base |
| `scripts/` | Scripts de migration (base MySQL → SQL Postgres, images → Storage) |

## Mise en route

### 1. Projet Supabase

1. Créer un projet sur [supabase.com](https://supabase.com) (région la plus proche, ex. *Frankfurt*).
2. Appliquer le schéma, **au choix** :
   - en CLI : `npx supabase login`, `npx supabase link --project-ref <ref>`, puis `npx supabase db push` ;
   - ou coller le contenu de `supabase/migrations/20261202000000_init.sql` dans *SQL Editor* et l'exécuter.
3. Charger le contenu : exécuter `supabase/seed.sql` dans *SQL Editor* (ou `npx supabase db push --include-seed`).
4. Données privées (abonnés newsletter, messages) : exécuter `scripts/out/private-seed.sql` dans *SQL Editor*. Ce fichier n'est **pas** versionné.

### 2. Variables d'environnement

Copier `.env.example` en `.env.local` et renseigner les valeurs (*Project Settings → API* dans Supabase) :

| Variable | Rôle |
| --- | --- |
| `NEXT_PUBLIC_SITE_URL` | URL publique du site |
| `NEXT_PUBLIC_SUPABASE_URL`, `NEXT_PUBLIC_SUPABASE_ANON_KEY` | Accès public Supabase |
| `SUPABASE_SERVICE_ROLE_KEY` | Côté serveur uniquement (formulaires publics, script d'images). Ne jamais l'exposer. |
| `RATE_LIMIT_SALT` | Chaîne aléatoire pour hacher les IP (anti-spam) |
| `CRON_SECRET` | Chaîne aléatoire protégeant `/api/keepalive` (voir ci-dessous) |
| `RESEND_API_KEY`, `MAIL_FROM`, `CONTACT_TO_EMAIL` | Facultatif : notification e-mail des messages/devis via [Resend](https://resend.com) |

### 3. Images

Les 166 images de l'ancien site ont été extraites dans `scripts/out/storage` (non versionné). Pour les envoyer dans le bucket `media` :

```bash
node --env-file=.env.local scripts/upload-storage.mjs
```

Pour régénérer `seed.sql` et les images depuis le dump MySQL (`bertin_dev_db.sql`, non versionné) : `node scripts/migrate-legacy.mjs`.

### 4. Compte administrateur

1. Supabase → *Authentication → Users → Add user* : créer votre utilisateur (e-mail + mot de passe, « Auto confirm »).
2. Dans *SQL Editor* :
   ```sql
   insert into public.admin_users (user_id)
   select id from auth.users where email = 'votre@email';
   ```
3. Désactiver les inscriptions publiques : *Authentication → Sign In / Providers → Allow new users to sign up* = off.

Se connecter ensuite sur `/admin/login`.

### 5. Développement local

```bash
npm install
npm run dev     # http://localhost:3000
npm run lint
npx tsc --noEmit
```

Sans variables Supabase, le site démarre quand même (listes vides).

### 6. Déploiement Vercel

1. Importer le dépôt dans Vercel (framework détecté automatiquement).
2. Ajouter les variables d'environnement ci-dessus (Production + Preview).
3. Activer *Analytics* dans l'onglet du projet.
4. Brancher le domaine. Les anciennes URL (`/Public/index.php?id_page=…`) sont redirigées automatiquement (`next.config.ts`).
5. Dans Supabase → *Authentication → URL Configuration*, mettre l'URL du site en *Site URL*.

### Garder le projet Supabase gratuit actif

Un projet Supabase gratuit est mis en pause après 7 jours sans activité. `vercel.json` déclare un Cron Job Vercel qui appelle `/api/keepalive` deux fois par semaine (lundi et jeudi à 6 h UTC, soit au plus 4 jours sans requête) ; cette route exécute une petite requête sur la base.

- Définir `CRON_SECRET` dans les variables Vercel (Vercel l'envoie automatiquement au cron).
- Vérifier dans Vercel → *Settings → Cron Jobs* (bouton *Run* pour tester) ; les crons ne tournent qu'en production.

### Référencement (SEO)

Déjà en place : URL canoniques, balises Open Graph / X avec images générées (`opengraph-image.tsx`), données structurées JSON-LD (Person, WebSite, ProfessionalService, BlogPosting, CreativeWork, FAQPage, BreadcrumbList), `sitemap.xml`, `robots.txt`, flux RSS (`/blog/rss.xml`), manifeste, `noindex` sur `/admin`, redirections 301 des anciennes URL PHP (pages et articles).

Après la mise en ligne :

1. Vérifier que `NEXT_PUBLIC_SITE_URL` contient le domaine définitif (`https://…`, sans `/` final) : il sert aux URL canoniques, au sitemap et aux images de partage.
2. [Google Search Console](https://search.google.com/search-console) : la propriété de l'ancien site reste validée grâce à `public/google24ba9bad02c780b8.html`. Sinon, ajouter une propriété *Domaine* (enregistrement DNS) ou renseigner `GOOGLE_SITE_VERIFICATION`. Soumettre ensuite `https://<domaine>/sitemap.xml`.
3. [Bing Webmaster Tools](https://www.bing.com/webmasters) : importer depuis Search Console ou renseigner `BING_SITE_VERIFICATION`.
4. Tester une page avec le [test des résultats enrichis](https://search.google.com/test/rich-results) et un lien d'article avec l'[inspecteur de partage LinkedIn](https://www.linkedin.com/post-inspector/).
5. Contrôler les performances (Core Web Vitals) avec [PageSpeed Insights](https://pagespeed.web.dev/).

## Sécurité

- Toutes les tables ont la RLS activée : lecture publique du contenu publié seulement, écriture réservée aux administrateurs (`is_admin()`).
- Les formulaires publics (contact, devis, commentaires, newsletter) passent par des actions serveur avec validation zod, champ piège, délai minimal et limitation de débit par IP hachée.
- Les commentaires ne sont visibles qu'après validation dans `/admin/commentaires`.
- Le dump SQL et `scripts/out/` contiennent des données personnelles : ils sont exclus de Git (`.gitignore`).
