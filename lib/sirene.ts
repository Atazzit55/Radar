import "server-only";
import { readFile } from "node:fs/promises";
import path from "node:path";
import type { CompanyView, SearchFilters, SearchResult } from "@/lib/types";

const API_URL = "https://recherche-entreprises.api.gouv.fr/search";
const PER_PAGE = 25; // le maximum autorisé par l'API

/** L'API a répondu 429 : plus de 7 requêtes par seconde depuis notre IP. */
export class RateLimitError extends Error {
  constructor(public readonly retryAfter: number) {
    super(`API Recherche d'entreprises saturée, réessayer dans ${retryAfter} s`);
    this.name = "RateLimitError";
  }
}

/** Une entreprise telle que l'API la renvoie, réduite aux champs qu'on garde. */
type ApiCompany = {
  siren: string;
  nom_complet: string;
  date_creation: string | null;
  etat_administratif: "A" | "C";
  section_activite_principale: string | null;
  activite_principale: string | null;
  tranche_effectif_salarie: string | null;
  siege?: { code_postal: string | null; libelle_commune: string | null } | null;
};

type ApiResponse = {
  results: ApiCompany[];
  total_results: number;
  page: number;
  total_pages: number;
};

/** Traduit le format de l'API vers le nôtre : un seul endroit à changer si l'API change. */
function toCompanyView(c: ApiCompany): CompanyView {
  return {
    siren: c.siren,
    name: c.nom_complet,
    state: c.etat_administratif === "A" ? "ACTIVE" : "CEASED",
    section: c.section_activite_principale ?? null,
    nafCode: c.activite_principale ?? null,
    createdOn: c.date_creation ? new Date(c.date_creation) : null,
    headcountRange: c.tranche_effectif_salarie ?? null,
    postalCode: c.siege?.code_postal ?? null,
    city: c.siege?.libelle_commune ?? null,
  };
}

const useFixtures = () => process.env.DATA_SOURCE === "fixtures";

async function callApi(params: URLSearchParams): Promise<ApiResponse> {
  params.set("minimal", "true");
  params.set("include", "siege");
  const response = await fetch(`${API_URL}?${params}`, {
    signal: AbortSignal.timeout(5000), // l'API ne répond pas en 5 s : on abandonne
    next: { revalidate: 3600 }, // une heure de cache côté Next pour rester sous 7 requêtes/s
  });
  if (response.status === 429) {
    throw new RateLimitError(Number(response.headers.get("Retry-After")) || 1);
  }
  if (!response.ok) throw new Error(`API Recherche d'entreprises : HTTP ${response.status}`);
  return response.json();
}

/** Mode hors ligne : de vraies réponses de l'API, enregistrées dans fixtures/. */
async function readFixture(name: string): Promise<ApiResponse> {
  const file = path.join(process.cwd(), "fixtures", name);
  return JSON.parse(await readFile(file, "utf8"));
}

export async function searchCompanies(filters: SearchFilters): Promise<SearchResult> {
  let data: ApiResponse;

  if (useFixtures()) {
    data = await readFixture(/^\d{9}$/.test(filters.q) ? "search-siren.json" : "search-dinum.json");
    data = {
      ...data,
      results: data.results.filter(
        (c) =>
          (!filters.etat || c.etat_administratif === filters.etat) &&
          (!filters.section || c.section_activite_principale === filters.section),
      ),
    };
  } else {
    const params = new URLSearchParams({ q: filters.q, page: String(filters.page), per_page: String(PER_PAGE) });
    if (filters.section) params.set("section_activite_principale", filters.section);
    if (filters.departement) params.set("departement", filters.departement);
    if (filters.etat) params.set("etat_administratif", filters.etat);
    data = await callApi(params);
  }

  return {
    results: data.results.slice(0, PER_PAGE).map(toCompanyView),
    total: data.total_results,
    page: data.page,
    totalPages: data.total_pages,
  };
}

/** Une entreprise par son SIREN, ou null si elle n'existe pas. */
export async function getCompany(siren: string): Promise<CompanyView | null> {
  if (!/^\d{9}$/.test(siren)) return null;

  let candidates: ApiCompany[];
  if (useFixtures()) {
    const files = await Promise.all([readFixture("search-siren.json"), readFixture("search-dinum.json")]);
    candidates = files.flatMap((f) => f.results);
  } else {
    // Un q de 9 chiffres est lu comme un SIREN par l'API.
    candidates = (await callApi(new URLSearchParams({ q: siren, per_page: "1" }))).results;
  }

  const found = candidates.find((c) => c.siren === siren);
  return found ? toCompanyView(found) : null;
}
