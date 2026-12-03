export const site = {
  name: "Bertin Mounok",
  title: "Bertin Mounok — Consultant développeur web, mobile & Windows",
  description:
    "Consultant développeur front & back-end : applications web, mobiles Android et logiciels Windows. Analyse, conception, implémentation et déploiement.",
  url: (process.env.NEXT_PUBLIC_SITE_URL ?? "http://localhost:3000").replace(/\/$/, ""),
  email: "bertin.dev@outlook.fr",
  phone: "+237 694 04 89 25",
  phoneHref: "tel:+237694048925",
  location: "Yaoundé, Cameroun",
  socials: [
    { label: "LinkedIn", href: "https://www.linkedin.com/in/bertin-mounok-415754120/", icon: "/img/socials/LinkedIn-Bertin-Mounok.svg" },
    { label: "GitHub", href: "https://github.com/bertin-dev", icon: "/img/socials/Github_Bertin-Mounok.svg" },
    { label: "Twitter", href: "https://twitter.com/bertin_dev", icon: "/img/socials/Twitter-Bertin-Mounok.svg" },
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
