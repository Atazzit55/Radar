import { readdirSync, readFileSync } from "node:fs";
import path from "node:path";
import { describe, expect, it } from "vitest";
import { GET } from "@/app/api/openapi/route";

type Spec = { paths: Record<string, Record<string, unknown>> };

/** Chaque fichier route.ts sous app/api, avec son chemin OpenAPI ([id] devient {id}) et ses méthodes exportées. */
function routeFiles(dir = "app/api"): { path: string; methods: string[] }[] {
  return readdirSync(dir, { withFileTypes: true }).flatMap((entry) => {
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) return routeFiles(full);
    if (entry.name !== "route.ts") return [];
    const source = readFileSync(full, "utf8");
    const methods = [...source.matchAll(/export\s+(?:async\s+)?function\s+(GET|POST|PUT|PATCH|DELETE)\b/g)].map((m) => m[1]);
    const route = "/" + path.dirname(full).replace(/^app\//, "").replace(/\[(\w+)\]/g, "{$1}");
    return [{ path: route, methods }];
  });
}

describe("GET /api/openapi", () => {
  it("CA14 · chaque route de app/api et chacune de ses méthodes figurent dans le contrat", async () => {
    const spec = (await (await GET()).json()) as Spec;
    const routes = routeFiles();

    expect(routes.length).toBeGreaterThan(0);
    for (const route of routes) {
      for (const method of route.methods) {
        expect(spec.paths[route.path]?.[method.toLowerCase()], `${method} ${route.path}`).toBeDefined();
      }
    }
  });

  it("le body de POST /api/notes reprend le schéma zod de la validation", async () => {
    const spec = (await (await GET()).json()) as Spec;
    const post = spec.paths["/api/notes"].post as {
      requestBody: { content: { "application/json": { schema: { required: string[]; properties: Record<string, { maxLength?: number }> } } } };
    };
    const schema = post.requestBody.content["application/json"].schema;

    expect(schema.required).toEqual(expect.arrayContaining(["siren", "content"]));
    expect(schema.properties.content.maxLength).toBe(2000);
  });
});
