import { readFileSync } from "node:fs";
import { cacheLife } from "next/cache";
import { afterEach, describe, expect, it, vi } from "vitest";
import { getCompany, RateLimitError, searchCompanies } from "@/lib/sirene";

// "server-only" interdit l'import côté navigateur ; dans Vitest, on le neutralise.
vi.mock("server-only", () => ({}));
// Hors de Next, cacheLife lève une erreur : on la remplace par un espion pour vérifier la politique de cache.
vi.mock("next/cache", () => ({ cacheLife: vi.fn() }));

afterEach(() => {
  vi.unstubAllEnvs();
  vi.unstubAllGlobals();
  vi.mocked(cacheLife).mockClear();
});

type RawCompany = { siren: string; etat_administratif: "A" | "C" };
const raw = JSON.parse(readFileSync("fixtures/search-dinum.json", "utf8")) as { results: RawCompany[] };

describe("searchCompanies", () => {
  it("CA8 · sur une fixture : au plus 25 résultats, état A traduit en ACTIVE et C en CEASED", async () => {
    vi.stubEnv("DATA_SOURCE", "fixtures");

    const { results } = await searchCompanies({ q: "dinum", page: 1 });

    expect(results.length).toBeGreaterThan(0);
    expect(results.length).toBeLessThanOrEqual(25);
    expect(results.map((c) => c.state)).toEqual(
      raw.results.slice(0, 25).map((c) => (c.etat_administratif === "A" ? "ACTIVE" : "CEASED")),
    );
  });

  it("CA9 · l'API répond 429 : RateLimitError avec le délai de Retry-After", async () => {
    vi.stubEnv("DATA_SOURCE", "api");
    vi.stubGlobal(
      "fetch",
      vi.fn(async () => new Response('{"erreur":"Trop de requêtes"}', { status: 429, headers: { "Retry-After": "2" } })),
    );

    const error = await searchCompanies({ q: "dinum", page: 1 }).catch((e: unknown) => e);

    expect(error).toBeInstanceOf(RateLimitError);
    expect((error as RateLimitError).retryAfter).toBe(2);
  });

  it("appelle l'API avec 25 résultats par page, sans les blocs inutiles", async () => {
    vi.stubEnv("DATA_SOURCE", "api");
    const fetchMock = vi.fn(async () => Response.json({ results: [], total_results: 0, page: 1, per_page: 25, total_pages: 0 }));
    vi.stubGlobal("fetch", fetchMock);

    await searchCompanies({ q: "dinum", page: 2, etat: "A" });

    const url = new URL(String((fetchMock.mock.calls[0] as unknown[])[0]));
    expect(url.searchParams.get("per_page")).toBe("25");
    expect(url.searchParams.get("page")).toBe("2");
    expect(url.searchParams.get("minimal")).toBe("true");
    expect(url.searchParams.get("include")).toBe("siege");
    expect(url.searchParams.get("etat_administratif")).toBe("A");
  });
});

describe("getCompany", () => {
  it("renvoie l'entreprise d'un SIREN présent dans les fixtures, null sinon", async () => {
    vi.stubEnv("DATA_SOURCE", "fixtures");

    expect((await getCompany("130025265"))?.siren).toBe("130025265");
    expect(await getCompany("000000000")).toBeNull();
    expect(await getCompany("pas-un-siren")).toBeNull();
  });
});

describe("cache de l'API publique", () => {
  it("CA15 · une réponse 200 est gardée une heure", async () => {
    vi.stubEnv("DATA_SOURCE", "api");
    vi.stubGlobal("fetch", vi.fn(async () => Response.json({ results: [], total_results: 0, page: 1, per_page: 25, total_pages: 0 })));

    await searchCompanies({ q: "dinum", page: 1 });

    expect(cacheLife).toHaveBeenCalledTimes(1);
    expect(cacheLife).toHaveBeenCalledWith("hours");
  });

  it("CA15 · un 429 n'est jamais gardé, et lève toujours RateLimitError", async () => {
    vi.stubEnv("DATA_SOURCE", "api");
    vi.stubGlobal("fetch", vi.fn(async () => new Response("{}", { status: 429, headers: { "Retry-After": "4" } })));

    const error = await searchCompanies({ q: "dinum", page: 1 }).catch((e: unknown) => e);

    expect(cacheLife).toHaveBeenCalledTimes(1);
    expect(cacheLife).toHaveBeenCalledWith(expect.objectContaining({ expire: 0 }));
    expect(error).toBeInstanceOf(RateLimitError);
    expect((error as RateLimitError).retryAfter).toBe(4);
  });
});
