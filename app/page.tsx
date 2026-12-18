import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import { SearchIcon } from "@/components/icons";
import { ResultsTable } from "@/components/search/ResultsTable";
import { ResultsSkeleton } from "@/components/Skeletons";
import { buttonClasses } from "@/components/ui/Button";
import { prisma } from "@/lib/prisma";
import { getCurrentUser } from "@/lib/session";

export const metadata: Metadata = { title: "Mes entreprises" };

export default function HomePage() {
  return (
    <>
      <div className="flex flex-wrap items-end justify-between gap-4">
        <h1 className="font-display text-display">Mes entreprises</h1>
        <Link href="/search" className={buttonClasses()}>
          <SearchIcon />
          Chercher une entreprise
        </Link>
      </div>
      <Suspense fallback={<ResultsSkeleton label="Chargement de vos entreprises…" />}>
        <FollowedCompanies />
      </Suspense>
    </>
  );
}

async function FollowedCompanies() {
  const user = await getCurrentUser();
  if (!user) {
    return <Notice>Choisissez une session de démo, Alice ou Bob, en haut à droite.</Notice>;
  }

  const follows = await prisma.follow.findMany({
    where: { userId: user.id },
    orderBy: { createdAt: "desc" },
    include: { company: true },
  });

  if (follows.length === 0) {
    return <Notice>{user.name} ne suit encore aucune entreprise. Lancez une recherche pour en ajouter.</Notice>;
  }

  const companies = follows.map((f) => f.company);
  return <ResultsTable companies={companies} followed={new Set(companies.map((c) => c.siren))} canFollow />;
}

function Notice({ children }: { children: React.ReactNode }) {
  return (
    <p className="rounded-md border border-outline-variant bg-surface-lowest p-8 text-body-lg">{children}</p>
  );
}
