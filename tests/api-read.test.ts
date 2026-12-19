import { NextRequest } from "next/server";
import { afterAll, beforeEach, describe, expect, it, vi } from "vitest";
import { GET as getCompanyBySiren } from "@/app/api/companies/[siren]/route";
import { GET as getCompanies } from "@/app/api/companies/route";
import { GET as getFollows } from "@/app/api/follows/route";
import { GET as getNotes } from "@/app/api/notes/route";
import { GET as getSession } from "@/app/api/session/route";
import { followCompany } from "@/lib/follows";
import { prisma } from "@/lib/prisma";
import { params, resetDb, seedCompany, signIn } from "./helpers";
import { DINUM, RateLimitError, searchCompanies } from "./sirene-mock";

// Ces tests vérifient nos routes, pas l'API publique : on la remplace.
vi.mock("@/lib/sirene", () => import("./sirene-mock"));

const get = (path: string, cookie?: string) =>
  new NextRequest(`http://localhost${path}`, { headers: cookie ? { cookie } : {} });

beforeEach(resetDb);
afterAll(() => prisma.$disconnect());

describe("GET /api/session", () => {
  it("CA11 · sans session : 401", async () => {
    expect((await getSession(get("/api/session"))).status).toBe(401);
  });

  it("avec la session d'Alice : son id et son nom", async () => {
    const alice = await signIn("Alice");

    const res = await getSession(get("/api/session", alice.cookie));

    expect(res.status).toBe(200);
    expect(await res.json()).toEqual({ id: alice.user.id, name: "Alice" });
  });
});

describe("GET /api/notes?siren=", () => {
  it("CA11 · sans session : 401", async () => {
    expect((await getNotes(get(`/api/notes?siren=${DINUM.siren}`))).status).toBe(401);
  });

  it("400 si le SIREN n'a pas 9 chiffres", async () => {
    const alice = await signIn("Alice");

    expect((await getNotes(get("/api/notes?siren=1234", alice.cookie))).status).toBe(400);
  });

  it("CA12 · ne renvoie que les notes d'Alice, les plus récentes d'abord", async () => {
    const alice = await signIn("Alice");
    const bob = await signIn("Bob");
    await seedCompany(DINUM.siren);
    await prisma.note.createMany({
      data: [
        { siren: DINUM.siren, content: "Première", authorId: alice.user.id, createdAt: new Date("2026-01-01") },
        { siren: DINUM.siren, content: "Seconde", authorId: alice.user.id, createdAt: new Date("2026-02-01") },
        { siren: DINUM.siren, content: "Note de Bob", authorId: bob.user.id },
      ],
    });

    const res = await getNotes(get(`/api/notes?siren=${DINUM.siren}`, alice.cookie));

    expect(res.status).toBe(200);
    const notes = (await res.json()) as { content: string }[];
    expect(notes.map((n) => n.content)).toEqual(["Seconde", "Première"]);
  });
});

describe("GET /api/follows", () => {
  it("CA11 · sans session : 401", async () => {
    expect((await getFollows(get("/api/follows"))).status).toBe(401);
  });

  it("ne renvoie que les entreprises suivies par Alice", async () => {
    const alice = await signIn("Alice");
    const bob = await signIn("Bob");
    await followCompany(alice.user.id, DINUM);
    await followCompany(bob.user.id, { ...DINUM, siren: "429123540", name: "REDA" });

    const res = await getFollows(get("/api/follows", alice.cookie));

    expect(res.status).toBe(200);
    const companies = (await res.json()) as { siren: string }[];
    expect(companies.map((c) => c.siren)).toEqual([DINUM.siren]);
  });
});

describe("GET /api/companies", () => {
  it("CA13 · 400 sans q", async () => {
    expect((await getCompanies(get("/api/companies"))).status).toBe(400);
  });

  it("relaie la recherche avec les filtres de l'URL, comme la page", async () => {
    const res = await getCompanies(get("/api/companies?q=dinum&etat=a&page=2"));

    expect(res.status).toBe(200);
    expect(searchCompanies).toHaveBeenLastCalledWith(expect.objectContaining({ q: "dinum", etat: "A", page: 2 }));
    const body = (await res.json()) as { results: { siren: string }[] };
    expect(body.results[0].siren).toBe(DINUM.siren);
  });

  it("CA13 · l'API publique sature : 429 avec Retry-After", async () => {
    searchCompanies.mockRejectedValueOnce(new RateLimitError(3));

    const res = await getCompanies(get("/api/companies?q=dinum"));

    expect(res.status).toBe(429);
    expect(res.headers.get("Retry-After")).toBe("3");
  });
});

describe("GET /api/companies/[siren]", () => {
  it.each([
    ["pas-un-siren", 400],
    ["000000000", 404],
    [DINUM.siren, 200],
  ])("CA13 · %s : %i", async (siren, status) => {
    const res = await getCompanyBySiren(get(`/api/companies/${siren}`), params({ siren }));

    expect(res.status).toBe(status);
  });
});
