import Form from "next/form";
import Link from "next/link";
import { CloseIcon, SearchIcon } from "@/components/icons";
import { Button } from "@/components/ui/Button";
import { NAF_SECTIONS } from "@/lib/format";
import { searchHref } from "@/lib/search-params";
import type { SearchFilters } from "@/lib/types";

const FIELD =
  "w-full rounded-sm border border-outline-variant bg-surface-lowest px-4 py-2 text-body text-on-surface " +
  "placeholder:text-on-surface-variant focus:border-primary focus:outline-none focus:ring-1 focus:ring-primary " +
  "disabled:bg-surface-low disabled:text-on-surface-variant";

type SearchFormProps = { filters?: SearchFilters; disabled?: boolean };

/**
 * Formulaire GET : les critères vont dans l'URL, sans JavaScript à écrire.
 * `next/form` transforme l'envoi en navigation côté client.
 */
export function SearchForm({ filters, disabled = false }: SearchFormProps) {
  return (
    <section aria-label="Critères de recherche" className="flex flex-col gap-4">
      <Form action="/search" role="search" className="flex flex-col gap-4">
        <div className="flex items-center gap-2">
          <label className="relative flex flex-1 items-center">
            <span className="sr-only">Nom ou SIREN</span>
            <SearchIcon className="pointer-events-none absolute left-3 size-4 text-on-surface-variant" />
            <input
              type="search"
              name="q"
              defaultValue={filters?.q}
              placeholder="Nom ou SIREN"
              maxLength={100}
              disabled={disabled}
              className={`${FIELD} pl-10`}
            />
          </label>
          <Button type="submit" disabled={disabled}>
            Rechercher
          </Button>
        </div>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
          <label className="flex flex-col gap-1">
            <span className="text-label-sm text-on-surface-variant">Secteur</span>
            <select name="section" defaultValue={filters?.section ?? ""} disabled={disabled} className={FIELD}>
              <option value="">Tous les secteurs</option>
              {Object.entries(NAF_SECTIONS).map(([letter, label]) => (
                <option key={letter} value={letter}>
                  {letter} · {label}
                </option>
              ))}
            </select>
          </label>
          <label className="flex flex-col gap-1">
            <span className="text-label-sm text-on-surface-variant">Département</span>
            <input
              name="departement"
              defaultValue={filters?.departement}
              placeholder="Tous (ex. 75, 2A)"
              maxLength={3}
              pattern="\d{2,3}|2[AaBb]"
              title="Numéro de département : 75, 974, 2A…"
              disabled={disabled}
              className={FIELD}
            />
          </label>
          <label className="flex flex-col gap-1">
            <span className="text-label-sm text-on-surface-variant">État</span>
            <select name="etat" defaultValue={filters?.etat ?? ""} disabled={disabled} className={FIELD}>
              <option value="">Toutes</option>
              <option value="A">Active</option>
              <option value="C">Cessée</option>
            </select>
          </label>
        </div>
      </Form>

      {filters && <FilterChips filters={filters} />}
    </section>
  );
}

/** Un chip par filtre actif ; la croix est un lien vers la même recherche sans ce filtre. */
function FilterChips({ filters }: { filters: SearchFilters }) {
  const chips = [
    filters.section && { key: "section", label: `Secteur : ${filters.section} · ${NAF_SECTIONS[filters.section]}` },
    filters.departement && { key: "departement", label: `Département : ${filters.departement}` },
    filters.etat && { key: "etat", label: `État : ${filters.etat === "A" ? "Active" : "Cessée"}` },
  ].filter((chip): chip is { key: "section" | "departement" | "etat"; label: string } => Boolean(chip));

  if (chips.length === 0) return null;

  return (
    <ul className="flex flex-wrap items-center gap-2" aria-label="Filtres actifs">
      {chips.map((chip) => (
        <li
          key={chip.key}
          className="inline-flex items-center gap-1 rounded-full bg-status-neutral py-0.5 pl-3 pr-1 text-label-sm text-on-status-neutral"
        >
          {chip.label}
          <Link
            href={searchHref(filters, { [chip.key]: undefined, page: 1 })}
            aria-label={`Retirer le filtre ${chip.label}`}
            className="rounded-full p-1 hover:bg-surface-high"
          >
            <CloseIcon className="size-3" />
          </Link>
        </li>
      ))}
    </ul>
  );
}
