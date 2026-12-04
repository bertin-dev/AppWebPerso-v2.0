// Profil professionnel, d'après le CV (déc. 2026) — à modifier librement.
// Volontairement absents : coordonnées des référents (données personnelles de tiers).

export const profile = {
  fullName: "Ngando Mounok Hugues Bertin",
  headline: "Développeur Fullstack",
  yearsExperience: 10,
  summary:
    "Développeur fullstack passionné, avec plus de 10 ans d'expérience dans la conception et le développement de solutions logicielles web et mobiles robustes, modernes et évolutives. Solide expertise sur les écosystèmes .NET, Laravel, React / React Native et Flutter, avec une forte capacité à intégrer des services tiers (paiement, cloud, blockchain).",
  languages: [
    { name: "Français", level: "Courant" },
    { name: "Anglais", level: "Intermédiaire" },
  ],
  award: { label: "Lauréat du 3ᵉ prix Orange Fab Sénégal", year: "2024", project: "OZ Stream" },
};

export type Experience = {
  role: string;
  company: string;
  place: string;
  period: string;
  start: string; // AAAA-MM, pour le tri
  summary?: string;
  missions?: { name: string; text: string; stack: string[]; platforms?: string[] }[];
  stack?: string[];
  url?: string;
};

export const experiences: Experience[] = [
  {
    role: "Développeur Full Stack",
    company: "Innovative Technology Solutions",
    place: "Yaoundé, Cameroun",
    period: "Févr. 2022 — aujourd'hui",
    start: "2022-02",
    missions: [
      {
        name: "SFA — Sales Force Automation",
        text: "Intégration Odoo ↔ mobile, conception UML et sprints Agile. Solution déployée chez CHC Pharma, ADISCO et Commerce International.",
        stack: ["Odoo 19", "FastAPI", "React Native"],
        platforms: ["Web", "Android", "iOS"],
      },
      {
        name: "EVOCASH — Tokenization",
        text: "Application React Native connectée à un smart contract blockchain : achat et vente d'actifs, authentification multi-fournisseurs, tests unitaires Jest. Livrée à un client basé aux USA.",
        stack: ["TypeScript", "React Native", "Node.js", "Express.js", "Jest"],
      },
      {
        name: "GAS — Garantie Autonome Santé",
        text: "Application de gestion d'assurances : paiements électroniques, cotisations et remboursements, suivi d'activité et rapports.",
        stack: ["Flutter", "Dart", "Django", "Odoo", "CinetPay"],
        platforms: ["Android"],
      },
      {
        name: "NexTrade",
        text: "Solution de gestion marketing : parcours consommateur, IPP, BA, SBA, hôtesse et superviseur Horeca.",
        stack: ["Flutter", "Dart", "Django", "Odoo", "REST / RPC"],
        platforms: ["Android"],
      },
    ],
  },
  {
    role: "Développeur Mobile & Backend .NET",
    company: "SMOPAYE SARL",
    place: "Yaoundé, Cameroun",
    period: "Mars 2019 — févr. 2022",
    start: "2019-03",
    summary:
      "E-ZPASS : plateforme de paiement sans contact (NFC / QR) pour transports, commerces et pharmacies — backend ASP.NET Core, authentification MS Identity, CI/CD sur Azure DevOps.",
    stack: ["ASP.NET Core", "MS Identity", "Azure DevOps", "Android", "NFC"],
  },
  {
    role: "Développeur .NET",
    company: "ATIDOLF Nigeria Ltd",
    place: "Yaoundé, Cameroun",
    period: "Août 2017 — mars 2019",
    start: "2017-08",
    summary: "Développement et maintenance d'un ERP métier sur mesure : paie, RH, caisse, stock et droits d'accès.",
    stack: ["C#", "WinForms", ".NET Framework 4.5", "ADO.NET", "Telerik", "SQL Server", "Merise"],
  },
  {
    role: "Stagiaire",
    company: "Info-Mac",
    place: "Douala, Cameroun",
    period: "Juil. — sept. 2016",
    start: "2016-07",
    summary: "Refonte du site web de l'entreprise, création et sécurisation de sa page Facebook, gestion du parc informatique.",
    url: "https://www.info-mac.fr/",
  },
  {
    role: "Développeur Web & Responsable Formation",
    company: "Institut Salomon",
    place: "Douala, Cameroun",
    period: "Mai 2016 — juin 2017",
    start: "2016-05",
    summary: "Conception et administration du site web du centre, formation des apprenants en développement web, planification des cours.",
  },
];

export type Mission = {
  name: string;
  period: string;
  location: string;
  text: string;
  stack: string[];
  platforms: string[];
  badge?: string;
};

/** Projets freelance / remote (sélection). */
export const missions: Mission[] = [
  {
    name: "TopZenou",
    period: "Mars — août 2026",
    location: "Yaoundé",
    text: "Plateforme de préparation aux examens : quiz d'entraînement chronométrés et examens corrigés.",
    stack: [".NET", "Flutter", "Gemini"],
    platforms: ["Web", "Android"],
  },
  {
    name: "Marketplace Famateils B2B",
    period: "Depuis oct. 2025",
    location: "Yaoundé",
    text: "Audit, optimisation des performances, correction de bugs, amélioration UX/UI, API REST, abonnements, paiements et mise en production.",
    stack: ["C#", "ASP.NET", ".NET 8", "Flutter", "Claude Code"],
    platforms: ["Web", "Android", "iOS"],
  },
  {
    name: "Tekebarberhouse",
    period: "Oct. — déc. 2025",
    location: "Yaoundé",
    text: "SaaS de réservation : créneaux, planification, abonnements, points de fidélité, cartes cadeaux et paiements Mobile Money.",
    stack: ["Laravel 12", "React", "PHP 8.4", "TypeScript"],
    platforms: ["Web", "Android"],
  },
  {
    name: "Currency Circle",
    period: "Janv. — avr. 2025",
    location: "Royaume-Uni",
    text: "Application de conversion et de mise en relation de devises : authentification, OTP, chat temps réel, notifications push, historique et évaluation des transactions.",
    stack: ["React Native", "Expo", "Node.js", "TypeScript"],
    platforms: ["Android", "iOS"],
  },
  {
    name: "InLive Stream",
    period: "Nov. 2023 — mars 2024",
    location: "France",
    text: "Backend .NET 7 : refactorisation des uploads médias selon SOLID, journalisation, optimisation des files d'attente et authentification Identity.",
    stack: ["C#", ".NET 7 Web API", "Entity Framework", "SQL Server", "AWS S3", "Serilog"],
    platforms: ["Web"],
  },
  {
    name: "OZ Stream",
    period: "Depuis juil. 2021",
    location: "Sénégal",
    text: "Application de streaming pour Smart TV : conception, développement, pilotage Agile/Scrum, coordination technique et déploiement.",
    stack: ["Android TV", "Scrum"],
    platforms: ["Web", "Android", "iOS"],
    badge: "3ᵉ prix Orange Fab Sénégal 2024",
  },
  {
    name: "CINAF TV",
    period: "Janv. — mars 2021",
    location: "Douala",
    text: "Application Smart TV : intégration d'API REST, tests automatisés, maintenance évolutive et publication sur Google Play.",
    stack: ["Android", "MVP", "REST", "Espresso"],
    platforms: ["Android"],
  },
];

export const education = [
  { years: "2019 — 2020", title: "Licence professionnelle en informatique", school: "Institut Siantou", note: "Génie logiciel et bases de données" },
  { years: "2017 — 2018", title: "BTS Informatique de gestion", school: "Institut Supérieur de Gestion" },
  { years: "2015 — 2016", title: "DQP — Développement d'applications", school: "CIS Formation" },
  { years: "2013 — 2014", title: "Baccalauréat série C", school: "Collège Adonai" },
];

export const certifications = [
  { title: "C# & .NET", issuer: "OpenClassrooms", year: "2023", text: "C#, débogage, MVC / SOLID, SQL, ASP.NET Core, sécurisation d'applications .NET." },
  { title: "Développement web & PHP", issuer: "OpenClassrooms", year: "2023", text: "PHP orienté objet, PHP / MySQL, jQuery, HTML5 & CSS3, mise en ligne." },
  { title: "Outils & DevOps", issuer: "OpenClassrooms", year: "2023", text: "Git & GitHub, Docker, intégration et livraison continues (CI/CD), ligne de commande." },
  { title: "Android", issuer: "TestDome", year: "2020", text: "Certification développement mobile Android." },
];

/** Pays des clients (pour les statistiques). */
export const clientCountries = ["Cameroun", "États-Unis", "Royaume-Uni", "France", "Sénégal"];
