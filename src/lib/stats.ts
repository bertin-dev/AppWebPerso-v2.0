import type { Cv } from "./cv";
import type { Project } from "./types";

/* ----------------------------------------------------------------------------
 * Chiffres du portfolio, calculés à partir des données (accueil et /portfolio).
 * -------------------------------------------------------------------------- */

const simplify = (s: string) =>
  s
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, " ")
    .trim();

/** Mentions légales et pays retirés : « ATIDOLF NIG LTD » et « ATIDOLF Nigeria Ltd » donnent la même clé. */
const LEGAL_WORDS = new Set(["sarl", "sa", "sas", "sasu", "ltd", "llc", "inc", "gmbh", "plc", "nig", "nigeria", "cameroun", "cameroon", "co"]);
const companyKey = (name: string) =>
  simplify(name)
    .split(" ")
    .filter((w) => w && !LEGAL_WORDS.has(w))
    .join(" ");

/** Projets personnels : ce ne sont pas des clients. */
const SELF = /^(moi|moi meme|personnel|perso|bertin|bertin dev|bertin mounok)$/;

export type PortfolioStats = {
  /** Projets du portfolio + missions du CV (une mission déjà présente au portfolio n'est comptée qu'une fois). */
  projects: number;
  /** Entreprises distinctes (projets + expériences) + un client par mission freelance. */
  clients: number;
};

export function portfolioStats(cv: Pick<Cv, "experiences" | "missions">, projects: Pick<Project, "title" | "company">[]): PortfolioStats {
  const projectTitles = new Set(projects.map((p) => simplify(p.title)));
  const missionNames = [...cv.missions.map((m) => m.name), ...cv.experiences.flatMap((e) => (e.missions ?? []).map((m) => m.name))];
  const extraMissions = new Set(missionNames.map(simplify).filter((n) => n && !projectTitles.has(n)));

  const companies = new Set(
    [...projects.map((p) => p.company), ...cv.experiences.map((e) => e.company)]
      .filter((c): c is string => Boolean(c))
      .map(companyKey)
      .filter((k) => k && !SELF.test(k)),
  );
  // Chaque mission freelance correspond à un client, sauf si ce client figure déjà parmi les entreprises
  const freelanceClients = new Set(cv.missions.map((m) => companyKey(m.name)).filter((k) => k && !companies.has(k)));

  return { projects: projects.length + extraMissions.size, clients: companies.size + freelanceClients.size };
}

/** Pays des missions, pour les phrases d'accroche (« au Cameroun, au Royaume-Uni et en France »). */
export function countriesSentence(countries: string[]): string {
  const FEM = new Set(["France", "Belgique", "Suisse", "Allemagne", "Espagne", "Italie", "Côte d'Ivoire", "Guinée", "Tunisie", "Algérie", "Mauritanie", "Centrafrique"]);
  const PLURAL = new Set(["États-Unis", "Pays-Bas", "Émirats arabes unis"]);
  const withPrep = countries.map((c) => (PLURAL.has(c) ? `aux ${c}` : FEM.has(c) ? `en ${c}` : /^[AEIOUÉÈÊÎÔÛ]/i.test(c) ? `en ${c}` : `au ${c}`));
  if (withPrep.length <= 1) return withPrep.join("");
  return `${withPrep.slice(0, -1).join(", ")} et ${withPrep.at(-1)}`;
}
