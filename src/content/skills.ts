// Repris de legacy/Pages/Competences.php — à modifier librement.
export type Skill = { name: string; icon?: string; note?: string };
export type SkillGroup = { title: string; skills: Skill[] };

const icon = (file: string) => `/img/competences/${file}`;

export const skillGroups: SkillGroup[] = [
  {
    title: "Web",
    skills: [
      { name: "HTML / CSS", icon: icon("html5.png") },
      { name: "PHP", icon: icon("php.png") },
      { name: "JavaScript", icon: icon("js.png") },
      { name: "SQL", icon: icon("sql.png") },
      { name: "Ajax", icon: icon("Ajax develoment side image.png") },
    ],
  },
  {
    title: "Frameworks",
    skills: [
      { name: "jQuery", icon: icon("jQuery.png") },
      { name: "Bootstrap", icon: icon("bootstrap.png") },
      { name: "Laravel", icon: icon("laravel.png") },
      { name: "Xamarin", icon: icon("xamarin.png") },
    ],
  },
  { title: "CMS", skills: [{ name: "WordPress", icon: icon("wordpress.png") }] },
  {
    title: "Bases de données",
    skills: [
      { name: "MS Access", icon: icon("ms access.png") },
      { name: "MySQL", icon: icon("mysql.png") },
      { name: "SQL Server", icon: icon("sql server.png") },
    ],
  },
  {
    title: "Exécutable & mobile",
    skills: [
      { name: "C", icon: icon("c.png") },
      { name: "C#", icon: icon("csharp.png") },
      { name: "Android", icon: icon("android.png") },
    ],
  },
  { title: "Système", skills: [{ name: "Windows", icon: icon("windows.png") }] },
];

export const tools: Skill[] = [
  { name: "IntelliJ IDEA", icon: icon("intellij.png"), note: "IDE web" },
  { name: "PhpStorm", icon: icon("phpstorm.png"), note: "IDE web" },
  { name: "Visual Studio Code", icon: icon("ms_vs_code.png"), note: "IDE web" },
  { name: "Visual Studio", icon: icon("ms_vs_studio.png"), note: "IDE web, mobile, desktop" },
  { name: "Eclipse", icon: icon("eclipse_lumia.png"), note: "IDE web, desktop" },
  { name: "Android Studio", icon: icon("android_studio.png"), note: "IDE mobile" },
  { name: "Syncfusion", icon: icon("syncfusion_Logo.png"), note: "Composants Xamarin" },
  { name: "Telerik Reporting", icon: icon("telerik.png"), note: "Rapports .NET" },
  { name: "DevExpress", icon: icon("devexpress.png"), note: "Composants .NET" },
  { name: "Git", icon: icon("git.png"), note: "Versioning" },
  { name: "Composer", icon: icon("composer.png"), note: "Dépendances PHP" },
  { name: "Postman", icon: icon("postman.png"), note: "Tests d'API" },
];
