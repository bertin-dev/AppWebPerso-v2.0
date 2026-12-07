// Compétences d'après le CV (déc. 2026) — à modifier librement.
// `si` : identifiant simple-icons (logo SVG généré dans tech-icons.ts par `npm run icons`).
// `icon` : image locale, utilisée quand la marque n'existe pas dans simple-icons.
// `svg` : logo déjà résolu (contenu venant de Supabase).
export type Skill = { name: string; si?: string; icon?: string; note?: string; svg?: { path: string; hex: string } };
export type SkillGroup = { title: string; skills: Skill[] };

const icon = (file: string) => `/img/competences/${file}`;

export const skillGroups: SkillGroup[] = [
  {
    title: "Langages",
    skills: [
      { name: "C#", icon: icon("csharp.png") },
      { name: "TypeScript", si: "typescript" },
      { name: "JavaScript", si: "javascript" },
      { name: "PHP", si: "php" },
      { name: "Dart", si: "dart" },
      { name: "Kotlin / Java", si: "kotlin" },
      { name: "SQL", icon: icon("sql.png") },
      { name: "HTML / CSS", si: "html5" },
    ],
  },
  {
    title: "Backend",
    skills: [
      { name: "ASP.NET Core", si: "dotnet" },
      { name: "EF Core", si: "dotnet", note: "ORM .NET" },
      { name: "Laravel", si: "laravel" },
      { name: "Node.js", si: "nodedotjs" },
      { name: "Express", si: "express" },
      { name: "Django", si: "django" },
      { name: "FastAPI", si: "fastapi" },
      { name: "Odoo", si: "odoo", note: "ERP" },
    ],
  },
  {
    title: "Frontend & mobile",
    skills: [
      { name: "React", si: "react" },
      { name: "React Native", si: "react" },
      { name: "Expo", si: "expo" },
      { name: "Flutter", si: "flutter" },
      { name: "Android natif", si: "android" },
      { name: "Tailwind CSS", si: "tailwindcss" },
    ],
  },
  {
    title: "Bases de données",
    skills: [
      { name: "PostgreSQL", si: "postgresql" },
      { name: "MySQL", si: "mysql" },
      { name: "SQL Server", icon: icon("sql server.png") },
      { name: "Supabase", si: "supabase" },
    ],
  },
  {
    title: "Cloud & DevOps",
    skills: [
      { name: "Azure", note: "App Service, DevOps" },
      { name: "AWS", note: "S3" },
      { name: "Google Cloud", si: "googlecloud" },
      { name: "Docker", si: "docker" },
      { name: "CI / CD", si: "githubactions", note: "Azure DevOps, GitHub" },
      { name: "Vercel", si: "vercel" },
    ],
  },
  {
    title: "Intelligence artificielle",
    skills: [
      { name: "Claude Code", si: "claude" },
      { name: "Gemini", si: "googlegemini" },
      { name: "NotebookLM", si: "notebooklm" },
      { name: "ChatGPT" },
      { name: "DeepSeek", si: "deepseek" },
      { name: "Cursor", si: "cursor" },
    ],
  },
];

/** Méthodes et conception (affichées en badges). */
export const methods = ["Agile Scrum", "UML", "Merise", "SOLID", "Clean Architecture", "MVC / MVVM", "Tests unitaires", "API REST"];

export const tools: Skill[] = [
  { name: "Git / Gitflow", si: "git", note: "Versioning" },
  { name: "GitHub", si: "github", note: "Code & CI" },
  { name: "GitLab", si: "gitlab", note: "Code & CI" },
  { name: "Bitbucket", si: "bitbucket", note: "Code" },
  { name: "Jira", si: "jira", note: "Gestion de projet" },
  { name: "Redmine", si: "redmine", note: "Suivi des tickets" },
  { name: "MS Project", note: "Planification" },
  { name: "Trello", si: "trello", note: "Gestion de projet" },
  { name: "Notion", si: "notion", note: "Documentation" },
  { name: "Enterprise Architect", note: "Modélisation UML" },
  { name: "Visio", note: "Diagrammes" },
  { name: "MySQL Workbench", si: "mysql", note: "Modélisation BDD" },
  { name: "Postman", si: "postman", note: "Tests d'API" },
  { name: "Insomnia", si: "insomnia", note: "Tests d'API" },
  { name: "Swagger", si: "swagger", note: "Documentation d'API" },
  { name: "Figma", si: "figma", note: "Maquettes UI" },
  { name: "SonarQube", si: "sonarqubeserver", note: "Qualité du code" },
  { name: "Jest", si: "jest", note: "Tests JS / TS" },
  { name: "MSTest", note: "Tests .NET" },
  { name: "Visual Studio", icon: icon("ms_vs_studio.png"), note: "IDE .NET" },
  { name: "VS Code", icon: icon("ms_vs_code.png"), note: "Éditeur" },
  { name: "Android Studio", si: "androidstudio", note: "IDE mobile" },
  { name: "PhpStorm", si: "phpstorm", note: "IDE PHP" },
  { name: "IntelliJ IDEA", si: "intellijidea", note: "IDE" },
  { name: "Telerik", icon: icon("telerik.png"), note: "Composants .NET" },
];

/** Outils de collaboration (affichés en badges). */
export const collaboration = ["Slack", "Mattermost", "Google Meet", "Microsoft Teams", "Zoom", "Alfresco"];
