import type { Metadata } from "next";
import { Suspense } from "react";
import { Pagination } from "@/components/search/Pagination";
import { ResultsTable } from "@/components/search/ResultsTable";
import { SearchForm } from "@/components/search/SearchForm";
import { EmptyState, ErrorBanner, InitialState } from "@/components/search/SearchStates";
import { ResultsSkeleton, SearchPageSkeleton } from "@/components/Skeletons";
import { prisma } from "@/lib/prisma";
import { hasCriteria, parseSearchParams, searchHref } from "@/lib/search-params";
import { getCurrentUser } from "@/lib/session";
import { RateLimitError, searchCompanies } from "@/lib/sirene";
import type { SearchFilters, SearchResult } from "@/lib/types";

export const metadata: Metadata = { title: "Recherche" };

/**
 * La page elle-même est statique. Tout ce qui lit l'URL ou la base est sous Suspense :
 * avec Cache Components, c'est ce qui permet de servir le squelette tout de suite.
 */
export default function SearchPage({ searchParams }: PageProps<"/search">) {
  return (
    <>
      <h1 className="sr-only">Recherche d&apos;entreprises</h1>
      <Suspense fallback={<SearchPageSkeleton />}>
        <SearchContent searchParams={searchParams} />
      </Suspense>
    </>
  );
}

async function SearchContent({ searchParams }: Pick<PageProps<"/search">, "searchParams">) {
  const filters = parseSearchParams(await searchParams);
  const key = searchHref(filters);

  return (
    <>
      {/* key : les champs reprennent les valeurs de l'URL après chaque recherche */}
      <SearchForm key={`form:${key}`} filters={filters} />
      {hasCriteria(filters) ? (
        // key : nouveau squelette à chaque nouvelle recherche
        <Suspense key={`results:${key}`} fallback={<ResultsSkeleton />}>
          <Results filters={filters} />
        </Suspense>
      ) : (
        <InitialState />
      )}
    </>
  );
}

async function Results({ filters }: { filters: SearchFilters }) {
  let data: SearchResult;
  try {
    data = await searchCompanies(filters);
  } catch (error) {
    if (error instanceof RateLimitError) {
      return (
        <ErrorBanner
          message="L'API publique est saturée. Réessayez dans quelques secondes."
          retryHref={searchHref(filters)}
        />
      );
    }
    throw error; // erreur inattendue : app/error.tsx prend le relais
  }

  const user = await getCurrentUser();
  const followed = user ? await followedSirens(user.id, data.results.map((c) => c.siren)) : new Set<string>();

  return (
    <div className="flex flex-col gap-6">
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-outline-variant pb-2">
        <p className="text-body tabular-nums">
          {data.total.toLocaleString("fr-FR")} résultat{data.total > 1 ? "s" : ""}
          {data.totalPages > 1 && ` · page ${data.page} sur ${data.totalPages.toLocaleString("fr-FR")}`}
        </p>
        <p className="text-label-sm text-on-surface-variant">Source : API Recherche d&apos;entreprises (DINUM)</p>
      </div>

      {data.results.length === 0 ? (
        <EmptyState filters={filters} />
      ) : (
        <>
          <ResultsTable companies={data.results} followed={followed} canFollow={user !== null} />
          <Pagination filters={filters} totalPages={data.totalPages} />
        </>
      )}
    </div>
  );
}

/** Une seule requête pour savoir lesquels des 25 résultats sont déjà suivis. */
async function followedSirens(userId: string, sirens: string[]) {
  const rows = await prisma.follow.findMany({
    where: { userId, siren: { in: sirens } },
    select: { siren: true },
  });
  return new Set(rows.map((row) => row.siren));
}
