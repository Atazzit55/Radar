import { vi } from "vitest";

/** Valeurs de test : ce que lib/sirene.ts renverrait pour un SIREN connu. */
export const DINUM = {
  siren: "130025265",
  name: "DIRECTION INTERMINISTERIELLE DU NUMERIQUE",
  state: "ACTIVE" as const,
  section: "O",
  nafCode: "84.11Z",
  createdOn: null,
  headcountRange: null,
  postalCode: "75007",
  city: "PARIS",
};

/** Remplace l'API publique : seul le SIREN de DINUM existe. */
export const getCompany = vi.fn(async (siren: string) => (siren === DINUM.siren ? DINUM : null));

/** La même classe que lib/sirene.ts : les routes la reconnaissent avec instanceof. */
export class RateLimitError extends Error {
  constructor(public readonly retryAfter: number) {
    super(`API saturée, réessayer dans ${retryAfter} s`);
    this.name = "RateLimitError";
  }
}

/** Recherche simulée : renvoie toujours DINUM. */
export const searchCompanies = vi.fn(async (filters: { page: number }) => ({
  results: [DINUM],
  total: 1,
  page: filters.page,
  totalPages: 1,
}));
