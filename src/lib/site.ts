/**
 * Adresse publique du site, utilisée pour les liens partagés, les aperçus (Open Graph),
 * le sitemap et les URL canoniques. Ordre : NEXT_PUBLIC_SITE_URL, sauf si elle pointe
 * vers localhost alors qu'on tourne sur Vercel ; puis le domaine de production Vercel.
 */
function publicUrl(): string {
  const explicit = process.env.NEXT_PUBLIC_SITE_URL?.trim();
  const vercelHost = process.env.NEXT_PUBLIC_VERCEL_PROJECT_PRODUCTION_URL || process.env.VERCEL_PROJECT_PRODUCTION_URL;
  const onVercel = Boolean(process.env.NEXT_PUBLIC_VERCEL_ENV || process.env.VERCEL);
  if (explicit && !(onVercel && /localhost|127\.0\.0\.1/.test(explicit))) return explicit;
  if (vercelHost) return `https://${vercelHost}`;
  return explicit || "http://localhost:3000";
}

export const site = {
  name: "Bertin Mounok",
  title: "Bertin Mounok — Développeur Fullstack .NET, Laravel, React & Flutter",
  description:
    "Développeur fullstack à Yaoundé, plus de 10 ans d'expérience : applications web, mobiles (Flutter, React Native) et logiciels .NET, de l'analyse au déploiement cloud.",
  jobTitle: "Développeur Fullstack",
  keywords: [
    "développeur fullstack",
    "développeur freelance Cameroun",
    "développeur Yaoundé",
    ".NET",
    "ASP.NET Core",
    "Laravel",
    "React",
    "React Native",
    "Flutter",
    "Node.js",
    "Odoo",
    "application mobile",
    "application web",
  ],
  url: publicUrl().replace(/\/$/, ""),
  email: "bertin.dev@outlook.fr",
  phone: "+237 694 04 89 25",
  phoneHref: "tel:+237694048925",
  /** Lien WhatsApp (wa.me) avec un message prérempli. */
  whatsapp: `https://wa.me/237694048925?text=${encodeURIComponent("Bonjour Bertin, je vous contacte depuis votre site à propos d'un projet.")}`,
  /** Lien de prise de rendez-vous (Cal.com, Calendly…) : NEXT_PUBLIC_BOOKING_URL, facultatif. */
  bookingUrl: process.env.NEXT_PUBLIC_BOOKING_URL || null,
  location: "Yaoundé, Cameroun",
  socials: [
    { label: "LinkedIn", href: "https://www.linkedin.com/in/bertin-mounok", icon: "/img/socials/LinkedIn-Bertin-Mounok.svg" },
    { label: "GitHub", href: "https://github.com/bertin-dev", icon: "/img/socials/Github_Bertin-Mounok.svg" },
    { label: "X (Twitter)", href: "https://x.com/bertin_dev", icon: "/img/socials/Twitter-Bertin-Mounok.svg" },
    { label: "Facebook", href: "https://www.facebook.com/bertin.dev", icon: "/img/socials/Facebook-Bertin-Mounok.svg" },
  ],
  nav: [
    { href: "/", label: "Accueil" },
    { href: "/portfolio", label: "Portfolio" },
    { href: "/competences", label: "Compétences" },
    { href: "/services", label: "Services" },
    { href: "/blog", label: "Blog" },
    { href: "/culture", label: "Culture" },
    { href: "/a-propos", label: "À propos" },
    { href: "/contact", label: "Contact" },
  ],
} as const;

export const PLATFORMS = {
  web: { label: "Applications Web", short: "Web" },
  mobile: { label: "Applications Mobile", short: "Mobile" },
  windows: { label: "Applications Windows", short: "Windows" },
} as const;

export type Platform = keyof typeof PLATFORMS;
export const isPlatform = (v: string): v is Platform => v in PLATFORMS;
