import { SearchForm } from "@/components/search/SearchForm";

const BAR = "h-4 rounded-sm";
const WIDTHS = ["w-44", "w-40", "w-48", "w-36", "w-44", "w-40"];

/** Petit radar qui tourne pendant l'appel à l'API (arrêté si l'utilisateur réduit les animations). */
function ScanningLabel({ children }: { children: string }) {
  return (
    <div className="flex items-center gap-2 text-primary">
      <svg viewBox="0 0 24 24" className="size-5" fill="none" aria-hidden="true">
        <circle cx="12" cy="12" r="9" stroke="currentColor" strokeOpacity="0.25" strokeWidth="1.5" />
        <g className="origin-center animate-spin [animation-duration:1.8s] motion-reduce:animate-none">
          <path d="M12 12 L12 3 A9 9 0 0 1 20 8 Z" fill="currentColor" fillOpacity="0.25" />
          <path d="M12 12V3" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" />
        </g>
        <circle cx="12" cy="12" r="2" fill="currentColor" />
      </svg>
      <span className="text-label-sm text-on-surface">{children}</span>
    </div>
  );
}

/** Lignes fantômes à la place du tableau de résultats. */
export function ResultsSkeleton({ label = "Interrogation de l'API en cours…" }: { label?: string }) {
  return (
    <div className="flex flex-col gap-6" aria-busy="true">
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-outline-variant pb-2">
        <ScanningLabel>{label}</ScanningLabel>
        <p className="text-label-sm text-on-surface-variant">Source : API Recherche d&apos;entreprises (DINUM)</p>
      </div>
      <div className="overflow-hidden rounded-md border border-outline-variant bg-surface-lowest">
        <div className="h-9 border-b border-outline-variant bg-surface-low" />
        <ul className="divide-y divide-outline-variant motion-safe:animate-pulse">
          {WIDTHS.map((width, i) => (
            <li key={i} className="flex items-center gap-6 px-4 py-4">
              <div className={`${BAR} ${width} bg-surface-high`} />
              <div className={`${BAR} w-24 bg-surface-container`} />
              <div className={`${BAR} hidden w-32 bg-surface-container md:block`} />
              <div className={`${BAR} hidden w-24 bg-surface-container md:block`} />
              <div className="ml-auto h-7 w-16 rounded-sm bg-surface-container" />
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
}

/** Toute la page de recherche, le temps de lire l'URL. */
export function SearchPageSkeleton() {
  return (
    <>
      <SearchForm disabled />
      <ResultsSkeleton />
    </>
  );
}

export function CompanySkeleton() {
  return (
    <div className="flex flex-col gap-8" aria-busy="true">
      <div className="flex flex-col gap-6 rounded-md border border-outline-variant bg-surface-lowest p-6 motion-safe:animate-pulse">
        <div className="h-10 w-72 rounded-sm bg-surface-high" />
        <div className="h-4 w-56 rounded-sm bg-surface-container" />
        <div className="grid grid-cols-2 gap-6 border-t border-outline-variant pt-6 sm:grid-cols-4">
          {[0, 1, 2, 3].map((i) => (
            <div key={i} className="h-10 rounded-sm bg-surface-container" />
          ))}
        </div>
      </div>
      <ScanningLabel>Chargement de la fiche…</ScanningLabel>
    </div>
  );
}
