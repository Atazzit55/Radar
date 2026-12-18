import Link from "next/link";
import { FollowButton } from "@/components/FollowButton";
import { StateBadge } from "@/components/ui/Badge";
import { formatSiren, headcountLabel, NAF_SECTIONS } from "@/lib/format";
import type { CompanyView } from "@/lib/types";

const TH = "px-4 py-2 text-label-sm text-on-surface-variant";
const TD = "px-4 py-2";

type ResultsTableProps = {
  companies: CompanyView[];
  followed: ReadonlySet<string>;
  canFollow: boolean;
};

/**
 * Tableau dense des résultats. Le nom est un vrai lien, étiré sur toute la ligne
 * (after:inset-0) : la ligne entière est cliquable et reste accessible au clavier.
 */
export function ResultsTable({ companies, followed, canFollow }: ResultsTableProps) {
  return (
    <div className="overflow-x-auto rounded-md border border-outline-variant bg-surface-lowest">
      <table className="w-full border-collapse text-left">
        <thead>
          <tr className="border-b border-outline-variant bg-surface-low">
            <th scope="col" className={TH}>Entreprise</th>
            <th scope="col" className={TH}>SIREN</th>
            <th scope="col" className={TH}>Code NAF</th>
            <th scope="col" className={TH}>Siège</th>
            <th scope="col" className={TH}>Effectif</th>
            <th scope="col" className={`${TH} text-right`}>Suivi</th>
          </tr>
        </thead>
        <tbody className="divide-y divide-outline-variant">
          {companies.map((company) => (
            <tr key={company.siren} className="relative transition-colors duration-100 hover:bg-surface-low">
              <td className={TD}>
                <div className="flex flex-wrap items-center gap-2">
                  <Link
                    href={`/companies/${company.siren}`}
                    className="text-title text-on-surface after:absolute after:inset-0 focus-visible:outline-2 focus-visible:outline-primary"
                  >
                    {company.name}
                  </Link>
                  <StateBadge state={company.state} />
                </div>
              </td>
              <td className={`${TD} whitespace-nowrap font-mono text-mono tabular-nums`}>{formatSiren(company.siren)}</td>
              <td className={TD}>
                <div className="flex flex-col">
                  <span className="font-mono text-mono tabular-nums">{company.nafCode ?? "—"}</span>
                  {company.section && (
                    <span className="text-label-sm text-on-surface-variant">{NAF_SECTIONS[company.section]}</span>
                  )}
                </div>
              </td>
              {/* Code postal et ville sur deux lignes : le tableau tient dans la largeur, la colonne Suivi reste visible */}
              <td className={TD}>
                <div className="flex flex-col">
                  <span className="font-mono text-mono tabular-nums">{company.postalCode ?? "—"}</span>
                  {company.city && <span className="text-label-sm text-on-surface-variant">{company.city}</span>}
                </div>
              </td>
              <td className={`${TD} whitespace-nowrap text-body`}>{headcountLabel(company.headcountRange)}</td>
              {/* relative z-10 : le bouton passe au-dessus du lien étiré */}
              <td className={`${TD} relative z-10 whitespace-nowrap text-right`}>
                <FollowButton siren={company.siren} followed={followed.has(company.siren)} canFollow={canFollow} size="sm" />
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
