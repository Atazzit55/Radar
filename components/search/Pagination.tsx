import Link from "next/link";
import { ChevronLeftIcon, ChevronRightIcon } from "@/components/icons";
import { buttonClasses } from "@/components/ui/Button";
import { searchHref } from "@/lib/search-params";
import type { SearchFilters } from "@/lib/types";

/** Pages à afficher : la première, la dernière et les voisines de la page courante. */
function visiblePages(current: number, total: number) {
  const pages = new Set([1, total, current - 1, current, current + 1]);
  return [...pages].filter((p) => p >= 1 && p <= total).sort((a, b) => a - b);
}

const PAGE = "rounded-sm px-2 py-1 font-mono text-mono tabular-nums";

export function Pagination({ filters, totalPages }: { filters: SearchFilters; totalPages: number }) {
  if (totalPages <= 1) return null;
  const current = Math.min(filters.page, totalPages);
  const pages = visiblePages(current, totalPages);
  const edge = buttonClasses({ variant: "secondary", size: "sm" });

  return (
    <nav aria-label="Pagination des résultats" className="flex items-center justify-between gap-4 pt-2">
      {current > 1 ? (
        <Link href={searchHref(filters, { page: current - 1 })} className={edge}>
          <ChevronLeftIcon /> Précédent
        </Link>
      ) : (
        <span aria-hidden="true" className={`${edge} opacity-50`}>
          <ChevronLeftIcon /> Précédent
        </span>
      )}

      <ol className="flex items-center gap-1">
        {pages.map((page, i) => (
          <li key={page} className="flex items-center gap-1">
            {i > 0 && page - pages[i - 1] > 1 && (
              <span aria-hidden="true" className="px-1 font-mono text-mono text-on-surface-variant">…</span>
            )}
            {page === current ? (
              <span aria-current="page" className={`${PAGE} bg-primary text-white`}>
                {page}
              </span>
            ) : (
              <Link
                href={searchHref(filters, { page })}
                aria-label={`Page ${page}`}
                className={`${PAGE} border border-outline-variant bg-surface-lowest hover:bg-surface-low`}
              >
                {page}
              </Link>
            )}
          </li>
        ))}
      </ol>

      {current < totalPages ? (
        <Link href={searchHref(filters, { page: current + 1 })} className={edge}>
          Suivant <ChevronRightIcon />
        </Link>
      ) : (
        <span aria-hidden="true" className={`${edge} opacity-50`}>
          Suivant <ChevronRightIcon />
        </span>
      )}
    </nav>
  );
}
