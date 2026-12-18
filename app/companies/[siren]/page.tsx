import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { CompanyCard } from "@/components/CompanyCard";
import { FollowButton } from "@/components/FollowButton";
import { ArrowLeftIcon } from "@/components/icons";
import { NotesSection } from "@/components/notes/NotesSection";
import { CompanySkeleton } from "@/components/Skeletons";
import { isSiren } from "@/lib/format";
import { prisma } from "@/lib/prisma";
import { getCurrentUser } from "@/lib/session";
import { getCompany } from "@/lib/sirene";

export const metadata: Metadata = { title: "Fiche entreprise" };

export default function CompanyPage({ params }: PageProps<"/companies/[siren]">) {
  return (
    <>
      <Link
        href="/search"
        className="inline-flex items-center gap-1 self-start rounded-sm text-label text-primary hover:underline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary"
      >
        <ArrowLeftIcon />
        Retour à la recherche
      </Link>
      <Suspense fallback={<CompanySkeleton />}>
        <Dossier params={params} />
      </Suspense>
    </>
  );
}

async function Dossier({ params }: Pick<PageProps<"/companies/[siren]">, "params">) {
  const { siren } = await params;
  if (!isSiren(siren)) notFound();

  const [company, user] = await Promise.all([getCompany(siren), getCurrentUser()]);
  if (!company) notFound();

  // Une seule requête SQL : la copie locale de l'entreprise, avec les notes
  // et le suivi de l'utilisateur connecté (include, pas de N+1).
  const local = user
    ? await prisma.company.findUnique({
        where: { siren },
        include: {
          notes: {
            where: { authorId: user.id },
            orderBy: { createdAt: "desc" },
            select: { id: true, content: true, createdAt: true },
          },
          follows: { where: { userId: user.id }, select: { userId: true } },
        },
      })
    : null;

  return (
    <div className="flex flex-col gap-8">
      <CompanyCard
        company={company}
        action={<FollowButton siren={siren} followed={(local?.follows.length ?? 0) > 0} canFollow={user !== null} />}
      />
      <NotesSection siren={siren} user={user} notes={local?.notes ?? []} />
    </div>
  );
}
