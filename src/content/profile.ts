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

/** Projet réalisé : en entreprise (rattaché à une expérience) ou en freelance. */
export type MissionDetail = {
  name: string;
  role?: string;
  period?: string;
  location?: string;
  text: string;
  stack: string[];
  platforms?: string[];
  achievements?: string[];
  url?: string; // lien Web
  androidUrl?: string; // Play Store / APK
  iosUrl?: string; // App Store / TestFlight
  outcome?: string; // résultat / livraison (« Déployé chez… »)
  badge?: string;
};

export type Experience = {
  role: string;
  company: string;
  place: string;
  period: string;
  start: string; // AAAA-MM, pour le tri
  summary?: string;
  missions?: MissionDetail[];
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
        role: "Conception, développement mobile, intégration de services",
        text: "Solution d'automatisation de la force de vente pour accroître les revenus et suivre les ventes en temps réel, reposant sur Odoo (ERP), un middleware Django, une application Flutter et Traccar (géolocalisation).",
        stack: ["Odoo", "Django", "Flutter", "Dart", "RPC / REST", "Traccar", "Redmine", "Alfresco"],
        platforms: ["Web", "Android", "iOS"],
        achievements: [
          "Conception fonctionnelle avec UML",
          "Développement du middleware et gestion des endpoints",
          "Communication entre Odoo et le mobile via RPC / REST",
          "Sprints Agile, tickets et revues de code",
          "Formation des utilisateurs finaux",
        ],
        url: "https://play.google.com/store/apps/details?id=com.its.sfa",
        outcome: "Déployé avec succès chez CHC Pharma, ADISCO et Commerce International.",
      },
      {
        name: "EVOCASH — Tokenization",
        role: "Conception, développement mobile, intégration de services",
        text: "Application mobile connectée à un smart contract blockchain : gestion d'actifs, achat, vente, dépôt, retrait et conversion. API Express.js, application React Native (Expo).",
        stack: ["TypeScript", "React Native", "Expo", "Node.js", "Express.js", "Jest", "TypeDoc"],
        platforms: ["Android", "iOS"],
        achievements: [
          "Conception fonctionnelle UML et intégration du design Figma",
          "Authentification, vérification OTP et création de compte ; connexion Google, Facebook et X",
          "Gestion des actifs : achat, vente, dépôt, retrait, conversion, historique filtré et graphiques",
          "Analyse comparative des marchés de devises et fil d'actualité financière",
          "Tests unitaires et couverture de code avec Jest, documentation technique TypeDoc",
        ],
        url: "https://evocash.org/",
        outcome: "Projet complet (code source et documentation) transmis au client aux États-Unis.",
      },
      {
        name: "GAS — Garantie Autonome Santé",
        role: "Conception, développement mobile, intégration des paiements",
        text: "Solution de gestion d'assurances santé reposant sur Odoo (ERP), un middleware Django et une application Flutter.",
        stack: ["Flutter", "Dart", "Django", "Odoo", "RPC / REST", "CinetPay"],
        platforms: ["Android"],
        achievements: [
          "Gestion des cotisations et des remboursements",
          "Historique des activités avec filtres et rapports",
          "Intégration de l'agrégateur de paiement électronique CinetPay",
          "Rédaction du manuel d'utilisation",
        ],
        url: "https://play.google.com/store/apps/details?id=com.gas.insurance&hl=fr",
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
    role: "Développeur .NET",
    company: "SMOPAYE SARL",
    place: "Yaoundé, Cameroun",
    period: "Mars 2019 — févr. 2022",
    start: "2019-03",
    summary: "Système multiservices d'offres de paiement électronique.",
    missions: [
      {
        name: "E-ZPASS",
        role: "Développement backend, CI/CD, support technique",
        text: "Plateforme de paiement sans contact (NFC, QR code) pour les transports, commerces et pharmacies : architecture multicouche avec Android, API Laravel, Bootstrap et ASP.NET Core.",
        stack: ["ASP.NET Core 3.1", "C#", "Entity Framework", "SQL Server", "MS Identity", "Azure DevOps", "Docker", "MSTest", "Android"],
        platforms: ["Web", "Android"],
        achievements: [
          "Conception et développement du backend .NET et de l'application mobile",
          "Authentification avec Identity et intégration des services de paiement",
          "Système de gestion et intégration continue (CI/CD) sur Azure DevOps",
          "Formation des utilisateurs finaux",
        ],
        outcome: "Déployé sur les serveurs de SMOPAYE SARL.",
      },
    ],
  },
  {
    role: "Développeur .NET",
    company: "ATIDOLF Nigeria Ltd",
    place: "Yaoundé, Cameroun",
    period: "Août 2017 — mars 2019",
    start: "2017-08",
    missions: [
      {
        name: "ERP métier",
        role: "Développement des modules de l'ERP",
        text: "ERP sur mesure en architecture MVC pour la gestion de la paie, des RH, de la caisse, du stock de gasoil et des droits d'accès.",
        stack: ["C#", "WinForms", "ADO.NET", ".NET Framework 4.5", "SQL Server 2016", "Telerik Reporting", "Inno Setup", "VSTS", "MSTest"],
        platforms: ["Windows"],
        achievements: [
          "Conception avec Merise",
          "Modules RH, paie, caisses, stock de gasoil et droits d'accès utilisateurs",
          "Procédures stockées SQL Server",
          "Maintenance corrective et évolutive, formation des utilisateurs finaux",
        ],
        outcome: "Déployé sur les serveurs d'ATIDOLF Nigeria Ltd.",
      },
    ],
  },
  {
    role: "Développeur Web & Responsable formation",
    company: "Institut Salomon",
    place: "Douala, Cameroun",
    period: "Mai 2016 — juin 2017",
    start: "2016-05",
    summary: "Conception et administration du site web du centre, formation des apprenants (MS Office, développement web), planification des cours des enseignants.",
    stack: ["PHP", "MySQL", "JavaScript", "jQuery", "HTML / CSS"],
  },
  {
    role: "Stagiaire",
    company: "Info-Mac",
    place: "Douala, Cameroun",
    period: "Juil. — sept. 2016",
    start: "2016-07",
    summary: "Création du nouveau site web de l'entreprise, création et sécurisation de sa page Facebook, gestion du parc informatique.",
    stack: ["PHP", "MySQL", "JavaScript", "HTML / CSS"],
    url: "https://www.info-mac.fr/",
  },
];

export type Mission = MissionDetail & { period: string; location: string; platforms: string[] };

/** Projets freelance / remote, du plus récent au plus ancien. */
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
    role: "Développement web & mobile",
    period: "Depuis oct. 2025",
    location: "Yaoundé",
    text: "Audit, maintenance corrective et évolutive, optimisation et développement de la plateforme B2B et de son application mobile.",
    stack: ["C#", ".NET Framework 4.5", "Web API .NET 8", "Flutter", "Dart", "Claude Code"],
    platforms: ["Web", "Android", "iOS"],
    achievements: [
      "Audit et prise en main de toute la plateforme",
      "Optimisation du temps de chargement des pages",
      "Corrections : connexion Google, commandes, paiements, newsletter, campagnes, foires, chat…",
      "Refonte UX/UI des pages paiements, commandes, campagnes, offres d'emploi et accueil",
      "Système d'abonnement et plans de souscription aux offres d'emploi",
      "Web API .NET 8 pour l'application mobile, mise en production",
    ],
    url: "https://www.famateilsb2b.com/",
  },
  {
    name: "Tekebarberhouse",
    role: "Développement web",
    period: "Oct. — déc. 2025",
    location: "Yaoundé",
    text: "SaaS de réservation pour salon de coiffure : analyse, conception, développement et mise en production.",
    stack: ["Laravel 12", "PHP 8.4", "React", "TypeScript", "MySQL"],
    platforms: ["Web", "Android"],
    achievements: [
      "API web : réservation par créneaux, planning des barbiers, gestion des rôles",
      "Points de fidélité calculés automatiquement, cartes cadeaux et abonnements",
      "Intégration du design et consommation de l'API avec React",
      "Configuration du serveur et mise en production",
    ],
    url: "https://tekebarberhouse.com/",
  },
  {
    name: "Currency Circle",
    role: "Développement mobile",
    period: "Janv. — avr. 2025",
    location: "Royaume-Uni",
    text: "Application de conversion automatique de devises et de mise en relation entre particuliers.",
    stack: ["TypeScript", "React Native", "Expo", "Node.js", "Bitbucket", "Trello"],
    platforms: ["Android", "iOS"],
    achievements: [
      "Intégration de tous les designs Figma et connexion Google (SSO)",
      "Traduction automatique selon la langue du téléphone ; inscription, OTP et mot de passe oublié",
      "Conversion des devises, gestion des offres et des correspondances",
      "Chat en temps réel avec notifications push",
      "Historique et évaluation de chaque correspondance",
    ],
    outcome: "Projet complet (code source et passation) transmis au Scrum Master.",
  },
  {
    name: "VIRSCHO",
    role: "Développement web & mobile",
    period: "Mai — sept. 2024",
    location: "Yaoundé",
    text: "Reprise et poursuite de la plateforme VIRSCHO (GENS SARL) : API Laravel, plateforme web et application mobile.",
    stack: ["Laravel 10", "PHP 8", "MySQL", "Bootstrap 5", "Flutter", "GitHub"],
    platforms: ["Web", "Android"],
    achievements: [
      "Analyse et conception avec UML",
      "Planning par phases jusqu'à la livraison, suivi sur Jira",
      "API Laravel, plateforme web (Bootstrap 5) et application mobile Flutter",
      "Migration de la base de données",
    ],
  },
  {
    name: "InLive Stream",
    role: "Développement backend .NET",
    period: "Nov. 2023 — mars 2024",
    location: "France",
    text: "Reprise et évolution du backend d'une plateforme de streaming.",
    stack: ["C#", ".NET 7 Web API", "Entity Framework", "SQL Server", "AWS S3", "Serilog", "Identity", "Swagger", "GitLab"],
    platforms: ["Web"],
    achievements: [
      "Refactorisation de l'upload des médias vers AWS S3 selon les principes SOLID",
      "Journalisation des erreurs et exceptions avec Serilog",
      "Optimisation du système de files d'attente",
      "Authentification avec ASP.NET Identity",
    ],
    url: "https://inlive-group.com/",
    outcome: "Code source transmis au Scrum Master en France.",
  },
  {
    name: "GEDLA",
    role: "Développement web",
    period: "Nov. 2022 — mai 2023",
    location: "Douala",
    text: "Solution de gestion électronique des documents (GED) pour ADS-SYS SARL : de l'analyse à la mise en production.",
    stack: ["Laravel 9", "PHP 8", "MySQL", "Bootstrap 4", "UML"],
    platforms: ["Web"],
    achievements: [
      "Diagrammes UML : cas d'utilisation, classes, séquence, activité",
      "Base de données et requêtes SQL",
      "Tests unitaires et intégration continue des modules",
      "Configuration du serveur de production",
    ],
    outcome: "Projet complet (code source et documentation) transmis à ADS-SYS SARL.",
  },
  {
    name: "OZ Stream",
    role: "Chef de projet, développement Android Smart TV",
    period: "Depuis juil. 2021",
    location: "Sénégal",
    text: "Solution de streaming vidéo : analyse, conception et application Android pour Smart TV.",
    stack: ["Android TV", "Scrum", "Trello", "GitHub"],
    platforms: ["Web", "Android", "iOS"],
    achievements: [
      "Analyse et conception de la solution de streaming",
      "Pilotage Scrum, planification et suivi des tâches sur Trello",
      "Revues de code et documentation technique",
      "Déploiement sur les serveurs de streaming et d'hébergement",
    ],
    url: "https://play.google.com/store/search?q=oz%20stream&c=apps",
    badge: "3ᵉ prix Orange Fab Sénégal 2024",
  },
  {
    name: "CINAF TV",
    role: "Développement Android Smart TV",
    period: "Janv. — mars 2021",
    location: "Douala",
    text: "Application de streaming vidéo pour Smart TV, publiée sur Google Play.",
    stack: ["Android", "MVP", "Leanback", "REST", "Espresso"],
    platforms: ["Android"],
    achievements: [
      "Architecture MVP et consommation de l'API REST",
      "Interface TV avec la bibliothèque Android Leanback",
      "Tests avec Espresso, maintenance corrective et évolutive",
      "Publication sur le Play Store",
    ],
    url: "https://play.google.com/store/search?q=cinaf&c=apps",
  },
];

export const education = [
  { years: "2019 — 2020", title: "Licence professionnelle en informatique", school: "Institut Siantou", note: "Génie logiciel et bases de données" },
  { years: "2017 — 2018", title: "BTS Informatique de gestion", school: "Institut Supérieur de Gestion" },
  { years: "2015 — 2016", title: "DQP — Développement d'applications", school: "CIS Formation", note: "Sous la tutelle du ministère de l'Emploi et de la Formation professionnelle" },
  { years: "2013 — 2014", title: "Baccalauréat scientifique, série C", school: "Collège Adonai" },
];

export const certifications = [
  { title: "C# & .NET", issuer: "OpenClassrooms", year: "2023", text: "C#, débogage, MVC / SOLID, SQL, ASP.NET Core, sécurisation d'applications .NET." },
  { title: "Développement web & PHP", issuer: "OpenClassrooms", year: "2023", text: "PHP orienté objet, PHP / MySQL, jQuery, HTML5 & CSS3, mise en ligne." },
  { title: "Outils & DevOps", issuer: "OpenClassrooms", year: "2023", text: "Git & GitHub, Docker, intégration et livraison continues (CI/CD), ligne de commande." },
  { title: "Android", issuer: "TestDome", year: "2020", text: "Certification développement mobile Android." },
];

/** Pays des clients (pour les statistiques). */
export const clientCountries = ["Cameroun", "États-Unis", "Royaume-Uni", "France", "Sénégal"];
