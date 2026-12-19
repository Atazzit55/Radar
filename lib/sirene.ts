import "server-only";
import { readFile } from "node:fs/promises";
import { cacheLife } from "next/cache";
import path from "node:path";
import type { CompanyView, SearchFilters, SearchResult } from "@/lib/types";

// Remplaçable pour les essais (un faux serveur local) ; en production, l'API de l'État.
const API_URL = process.env.SIRENE_API_URL ?? "https://recherche-entreprises.api.gouv.fr/search";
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

// Pas de préfixe « use » : ce n'est pas un hook React (la règle rules-of-hooks s'y tromperait).
const isFixtureMode = () => process.env.DATA_SOURCE === "fixtures";

/** Ce que renvoie l'appel mis en cache : un résultat sérialisable, jamais une exception (voir fetchApi). */
type ApiOutcome = { ok: true; data: ApiResponse } | { ok: false; status: number; retryAfter: number };

/**
 * L'appel HTTP à l'API, mis en cache côté serveur pour tous les visiteurs (Cache Components).
 * Une erreur levée ici perdrait sa classe en traversant le cache (plus d'instanceof RateLimitError) :
 * on renvoie donc un résultat, et c'est callApi qui lève l'erreur.
 */
async function fetchApi(query: string): Promise<ApiOutcome> {
  "use cache";
  const response = await fetch(`${API_URL}?${query}`, {
    signal: AbortSignal.timeout(5000), // l'API ne répond pas en 5 s : on abandonne
  });
  if (!response.ok) {
    cacheLife({ stale: 0, revalidate: 0, expire: 0 }); // un échec n'est jamais gardé (CA15)
    return { ok: false, status: response.status, retryAfter: Number(response.headers.get("Retry-After")) || 1 };
  }
  cacheLife("hours"); // une réponse valide est gardée une heure : on reste loin des 7 requêtes/s
  return { ok: true, data: await response.json() };
}

async function callApi(params: URLSearchParams): Promise<ApiResponse> {
  params.set("minimal", "true");
  params.set("include", "siege");
  params.sort(); // même requête, même clé de cache, quel que soit l'ordre des paramètres
  const outcome = await fetchApi(params.toString());
  if (outcome.ok) return outcome.data;
  if (outcome.status === 429) throw new RateLimitError(outcome.retryAfter);
  throw new Error(`API Recherche d'entreprises : HTTP ${outcome.status}`);
}

/** Mode hors ligne : de vraies réponses de l'API, enregistrées dans fixtures/. */
async function readFixture(name: string): Promise<ApiResponse> {
  const file = path.join(process.cwd(), "fixtures", name);
  return JSON.parse(await readFile(file, "utf8"));
}

export async function searchCompanies(filters: SearchFilters): Promise<SearchResult> {
  let data: ApiResponse;

  if (isFixtureMode()) {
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
  if (isFixtureMode()) {
    const files = await Promise.all([readFixture("search-siren.json"), readFixture("search-dinum.json")]);
    candidates = files.flatMap((f) => f.results);
  } else {
    // Un q de 9 chiffres est lu comme un SIREN par l'API.
    candidates = (await callApi(new URLSearchParams({ q: siren, per_page: "1" }))).results;
  }

  const found = candidates.find((c) => c.siren === siren);
  return found ? toCompanyView(found) : null;
}
