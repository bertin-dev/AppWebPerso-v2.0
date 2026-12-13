/** Adresse lisible à partir d'un nom : « Marketplace Famateils B2B » → « marketplace-famateils-b2b ». */
export function toSlug(s: string): string {
  return s
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 80);
}

export const missionPath = (name: string) => `/portfolio/missions/${toSlug(name)}`;
export const experiencePath = (company: string) => `/a-propos/experiences/${toSlug(company)}`;
