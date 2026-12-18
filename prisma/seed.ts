import { followCompany } from "@/lib/follows";
import { prisma } from "@/lib/prisma";
import { searchCompanies } from "@/lib/sirene";

/** Remet la démo à zéro : Alice, Bob, et trois entreprises suivies par Alice. */
async function main() {
  await prisma.$executeRaw`TRUNCATE "Note", "Follow", "Session", "Company", "User" CASCADE`;
  const alice = await prisma.user.create({ data: { name: "Alice" } });
  await prisma.user.create({ data: { name: "Bob" } });

  // Trois entreprises connues, cherchées par leur nom : la première réponse de l'API est suivie.
  const followed: string[] = [];
  for (const q of ["mistral ai", "doctolib", "back market"]) {
    const { results } = await searchCompanies({ q, page: 1 });
    if (!results[0] || followed.includes(results[0].name)) continue;
    await followCompany(alice.id, results[0]);
    followed.push(results[0].name);
  }

  console.log(`Seed : Alice et Bob créés. Alice suit : ${followed.join(", ") || "aucune entreprise"}.`);
}

main()
  .catch((error) => {
    console.error(error);
    process.exitCode = 1;
  })
  .finally(() => prisma.$disconnect());
