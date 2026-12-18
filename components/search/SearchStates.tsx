import Link from "next/link";
import { AlertIcon } from "@/components/icons";
import { buttonClasses } from "@/components/ui/Button";
import { searchHref } from "@/lib/search-params";
import type { SearchFilters } from "@/lib/types";

const PANEL = "flex flex-col items-start gap-4 rounded-md border border-outline-variant bg-surface-lowest p-8";

/** Exemples réels : la DINUM et son SIREN, tirés de la documentation de l'API. */
const EXAMPLES = ["dinum", "130025265"];

export function InitialState() {
  return (
    <section aria-label="Avant la recherche" className={PANEL}>
      <p className="max-w-prose text-body-lg">
        Saisissez une raison sociale ou un SIREN à 9 chiffres pour interroger la base publique des entreprises françaises.
      </p>
      <div className="flex flex-wrap items-center gap-2">
        <span className="text-label-sm text-on-surface-variant">Exemples :</span>
        {EXAMPLES.map((q) => (
          <Link
            key={q}
            href={`/search?q=${q}`}
            className="rounded-sm border border-outline-variant bg-surface-low px-4 py-1 font-mono text-mono text-primary hover:bg-surface-container"
          >
            {q}
          </Link>
        ))}
      </div>
    </section>
  );
}

export function EmptyState({ filters }: { filters: SearchFilters }) {
  const hasFilters = Boolean(filters.section || filters.departement || filters.etat);
  return (
    <section aria-label="Aucun résultat" className={PANEL}>
      <div className="flex flex-col gap-1">
        <p className="text-title">Aucune entreprise ne correspond</p>
        <p className="text-body text-on-surface-variant">
          {hasFilters ? "Essayez sans les filtres, ou avec un autre nom." : "Vérifiez l'orthographe ou essayez un SIREN."}
        </p>
      </div>
      {hasFilters && (
        <Link
          href={searchHref(filters, { section: undefined, departement: undefined, etat: undefined, page: 1 })}
          className={buttonClasses({ variant: "secondary" })}
        >
          Effacer les filtres
        </Link>
      )}
    </section>
  );
}

/** Bandeau d'erreur ; `retryHref` relance la même recherche. */
export function ErrorBanner({ message, retryHref }: { message: string; retryHref: string }) {
  return (
    <div
      role="alert"
      className="flex flex-wrap items-center justify-between gap-4 rounded-md border border-error bg-error-container px-6 py-4 text-on-error-container"
    >
      <p className="flex items-center gap-2 text-body">
        <AlertIcon className="size-5 shrink-0" />
        {message}
      </p>
      {/* <a> et non <Link> : un rechargement complet relance vraiment l'appel à l'API */}
      <a href={retryHref} className={buttonClasses({ variant: "secondary", size: "sm" })}>
        Réessayer
      </a>
    </div>
  );
}
