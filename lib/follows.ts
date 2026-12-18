import { prisma } from "@/lib/prisma";
import type { CompanyView } from "@/lib/types";

/**
 * Suit une entreprise : on met à jour la copie locale de l'entreprise, puis le suivi.
 * La clé de Follow est (userId, siren) : un deuxième clic ne crée pas de doublon (CA7).
 */
export async function followCompany(userId: string, company: CompanyView) {
  await prisma.$transaction([
    prisma.company.upsert({ where: { siren: company.siren }, create: company, update: company }),
    prisma.follow.upsert({
      where: { userId_siren: { userId, siren: company.siren } },
      create: { userId, siren: company.siren },
      update: {},
    }),
  ]);
}

/**
 * Arrête de suivre une entreprise. La condition porte sur l'utilisateur de la session :
 * on ne peut retirer que ses propres suivis. Si le suivi n'existe pas, rien ne se passe.
 * L'entreprise reste en base : les notes y sont attachées.
 */
export async function unfollowCompany(userId: string, siren: string) {
  await prisma.follow.deleteMany({ where: { userId, siren } });
}
