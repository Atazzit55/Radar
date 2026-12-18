import type { Company, Note } from "@/app/generated/prisma/client";

/** Ce que l'interface affiche d'une entreprise : une partie du modèle Prisma `Company`. */
export type CompanyView = Pick<
  Company,
  "siren" | "name" | "state" | "section" | "nafCode" | "createdOn" | "headcountRange" | "postalCode" | "city"
>;

export type NoteView = Pick<Note, "id" | "content" | "createdAt">;

export type SessionUser = { id: string; name: string };

/** Critères de recherche, lus et validés depuis l'URL par `parseSearchParams`. */
export type SearchFilters = {
  q: string;
  section?: string;
  departement?: string;
  etat?: "A" | "C";
  page: number;
};

export type SearchResult = {
  results: CompanyView[];
  total: number;
  page: number;
  totalPages: number;
};
