import Link from "next/link";
import { buttonClasses } from "@/components/ui/Button";

export default function CompanyNotFound() {
  return (
    <section className="flex flex-col items-start gap-4 rounded-md border border-outline-variant bg-surface-lowest p-8">
      <h1 className="font-display text-headline">Entreprise introuvable</h1>
      <p className="text-body text-on-surface-variant">
        Aucune entreprise ne porte ce SIREN dans la base publique. Un SIREN compte 9 chiffres.
      </p>
      <Link href="/search" className={buttonClasses({ variant: "secondary" })}>
        Retour à la recherche
      </Link>
    </section>
  );
}
