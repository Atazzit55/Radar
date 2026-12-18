import type { ReactNode } from "react";
import { CopySirenButton } from "@/components/CopySirenButton";
import { StateBadge } from "@/components/ui/Badge";
import { formatDay, formatSiren, headcountLabel, sectionLabel } from "@/lib/format";
import type { CompanyView } from "@/lib/types";

type CompanyCardProps = {
  company: CompanyView;
  /** Le bouton de suivi, rendu par la page qui connaît la session. */
  action?: ReactNode;
};

/** Carte d'identité de l'entreprise, en tête de fiche. */
export function CompanyCard({ company, action }: CompanyCardProps) {
  const facts = [
    { label: "Siège social", value: [company.postalCode, company.city].filter(Boolean).join(" ") || "Non renseigné" },
    { label: "Date de création", value: formatDay(company.createdOn), mono: true },
    { label: "Tranche d'effectif", value: headcountLabel(company.headcountRange) },
    { label: "Section NAF", value: sectionLabel(company.section) },
  ];

  return (
    <article className="flex flex-col gap-6 rounded-md border border-outline-variant bg-surface-lowest p-6">
      <header className="flex flex-col justify-between gap-4 sm:flex-row sm:items-start">
        <div className="flex flex-col gap-2">
          <div className="flex flex-wrap items-center gap-2">
            <h1 className="text-balance font-display text-display">{company.name}</h1>
            <StateBadge state={company.state} />
          </div>
          <div className="flex flex-wrap items-center gap-2 font-mono text-mono text-on-surface-variant tabular-nums">
            <span>SIREN {formatSiren(company.siren)}</span>
            <CopySirenButton siren={company.siren} />
            {company.nafCode && (
              <>
                <span aria-hidden="true" className="text-outline-variant">·</span>
                <span>NAF {company.nafCode}</span>
              </>
            )}
          </div>
        </div>
        {action}
      </header>

      <dl className="grid grid-cols-2 gap-6 border-t border-outline-variant pt-6 sm:grid-cols-4">
        {facts.map((fact) => (
          <div key={fact.label} className="flex flex-col gap-1">
            <dt className="text-label-sm text-on-surface-variant">{fact.label}</dt>
            <dd className={fact.mono ? "font-mono text-mono tabular-nums" : "text-body"}>{fact.value}</dd>
          </div>
        ))}
      </dl>

      <footer className="border-t border-outline-variant pt-4 text-label-sm text-on-surface-variant">
        Source : API Recherche d&apos;entreprises (DINUM)
      </footer>
    </article>
  );
}
