import { followCompany } from "@/lib/follows";
import { prisma } from "@/lib/prisma";
import { searchCompanies } from "@/lib/sirene";

/** Remet la démo à zéro : Alice, Bob, et trois entreprises suivies par Alice. */
async function main() {
  await prisma.$executeRaw`TRUNCATE "Note", "Follow", "Session", "Company", "User" CASCADE`;
  const alice = await prisma.user.create({ data: { name: "Alice" } });
  await prisma.user.create({ data: { name: "Bob" } });

  const { results } = await searchCompanies({ q: "dinum", page: 1 });
  const followed = results.slice(0, 3);
  for (const company of followed) await followCompany(alice.id, company);

  console.log(`Seed : Alice et Bob créés, Alice suit ${followed.length} entreprise(s).`);
}

main()
  .catch((error) => {
    console.error(error);
    process.exitCode = 1;
  })
  .finally(() => prisma.$disconnect());
