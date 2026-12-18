import { afterAll, beforeEach, describe, expect, it } from "vitest";
import { followCompany } from "@/lib/follows";
import { prisma } from "@/lib/prisma";
import { resetDb, signIn } from "./helpers";
import { DINUM } from "./sirene-mock";

beforeEach(resetDb);
afterAll(() => prisma.$disconnect());

describe("followCompany", () => {
  it("CA7 · suivre deux fois la même entreprise laisse une seule ligne Follow", async () => {
    const alice = await signIn("Alice");

    await followCompany(alice.user.id, DINUM);
    await followCompany(alice.user.id, DINUM);

    expect(await prisma.follow.count()).toBe(1);
    expect(await prisma.company.count()).toBe(1);
  });

  it("Alice et Bob peuvent suivre la même entreprise", async () => {
    const alice = await signIn("Alice");
    const bob = await signIn("Bob");

    await followCompany(alice.user.id, DINUM);
    await followCompany(bob.user.id, DINUM);

    expect(await prisma.follow.count()).toBe(2);
    expect(await prisma.company.count()).toBe(1);
  });
});
