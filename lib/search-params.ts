import { NAF_SECTIONS } from "@/lib/format";
import type { SearchFilters } from "@/lib/types";

type RawParams = Record<string, string | string[] | undefined>;

const first = (value: string | string[] | undefined) => (Array.isArray(value) ? value[0] : value)?.trim() ?? "";

/** Lit les critères dans l'URL et écarte toute valeur que l'API refuserait. */
export function parseSearchParams(raw: RawParams): SearchFilters {
  const section = first(raw.section).toUpperCase();
  const departement = first(raw.departement).toUpperCase();
  const etat = first(raw.etat).toUpperCase();
  const page = Number.parseInt(first(raw.page), 10);

  return {
    q: first(raw.q).slice(0, 100),
    section: section in NAF_SECTIONS ? section : undefined,
    departement: /^(\d{2,3}|2A|2B)$/.test(departement) ? departement : undefined,
    etat: etat === "A" || etat === "C" ? etat : undefined,
    page: Number.isInteger(page) && page > 0 ? page : 1,
  };
}

export const hasCriteria = (f: SearchFilters) => Boolean(f.q || f.section || f.departement || f.etat);

/** Construit l'URL de recherche ; `undefined` dans `changes` retire un critère. */
export function searchHref(filters: SearchFilters, changes: Partial<SearchFilters> = {}) {
  const next = { ...filters, ...changes };
  const params = new URLSearchParams();
  if (next.q) params.set("q", next.q);
  if (next.section) params.set("section", next.section);
  if (next.departement) params.set("departement", next.departement);
  if (next.etat) params.set("etat", next.etat);
  if (next.page > 1) params.set("page", String(next.page));
  const query = params.toString();
  return query ? `/search?${query}` : "/search";
}
