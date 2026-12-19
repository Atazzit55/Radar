import { z } from "zod";
import { NoteInput } from "@/lib/schemas";

/** Le body de POST /api/notes, tiré du schéma zod de la validation : la doc ne peut pas mentir. */
function noteInputSchema() {
  const schema = z.toJSONSchema(NoteInput, { io: "input" });
  delete schema.$schema; // OpenAPI 3.1 parle déjà JSON Schema 2020-12
  return schema;
}

const ref = (name: string) => ({ $ref: `#/components/schemas/${name}` });
const json = (schema: object, example?: unknown) => ({
  "application/json": example === undefined ? { schema } : { schema, example },
});
const fail = (description: string) => ({ description, content: json(ref("Error")) });
const session = [{ session: [] }];

const SIREN_DINUM = "130025265";

/** Le contrat de l'API au format OpenAPI 3.1, servi par GET /api/openapi et lu par la page /api-docs. */
export function buildOpenApi() {
  return {
    openapi: "3.1.0",
    info: {
      title: "API Radar",
      version: "1.0.0",
      description:
        "Suivi d'entreprises françaises à partir de l'API Recherche d'entreprises. " +
        "Les routes marquées « session » lisent le cookie HttpOnly posé en choisissant Alice ou Bob dans le bandeau.",
    },
    servers: [{ url: "/" }],
    tags: [
      { name: "Entreprises", description: "Données publiques, relayées depuis l'API de l'État" },
      { name: "Notes", description: "Notes privées : chacun ne voit que les siennes" },
      { name: "Suivi", description: "Les entreprises suivies" },
      { name: "Session", description: "L'utilisateur du cookie" },
      { name: "Service", description: "Santé et documentation" },
    ],
    components: {
      securitySchemes: {
        session: {
          type: "apiKey",
          in: "cookie",
          name: "session",
          description: "Jeton aléatoire de 32 octets, cookie HttpOnly, SameSite=Lax, Secure en production.",
        },
      },
      schemas: {
        Error: { type: "object", properties: { error: { type: "string" } }, required: ["error"] },
        User: {
          type: "object",
          properties: { id: { type: "string" }, name: { type: "string", enum: ["Alice", "Bob"] } },
          required: ["id", "name"],
        },
        Company: {
          type: "object",
          properties: {
            siren: { type: "string", pattern: "^\\d{9}$" },
            name: { type: "string" },
            state: { type: "string", enum: ["ACTIVE", "CEASED"], description: "A ou C dans Sirene" },
            section: { type: ["string", "null"], description: "Section NAF, une lettre" },
            nafCode: { type: ["string", "null"] },
            createdOn: { type: ["string", "null"], format: "date-time" },
            headcountRange: { type: ["string", "null"], description: "Code de tranche d'effectif Sirene" },
            postalCode: { type: ["string", "null"] },
            city: { type: ["string", "null"] },
          },
          required: ["siren", "name", "state"],
        },
        SearchResult: {
          type: "object",
          properties: {
            results: { type: "array", items: ref("Company"), maxItems: 25 },
            total: { type: "integer" },
            page: { type: "integer" },
            totalPages: { type: "integer" },
          },
          required: ["results", "total", "page", "totalPages"],
        },
        FollowedCompany: {
          allOf: [ref("Company"), { type: "object", properties: { followedAt: { type: "string", format: "date-time" } } }],
        },
        Note: {
          type: "object",
          properties: {
            id: { type: "string" },
            siren: { type: "string" },
            content: { type: "string" },
            createdAt: { type: "string", format: "date-time" },
            authorId: { type: "string", description: "Présent dans la réponse du POST" },
          },
          required: ["id", "siren", "content", "createdAt"],
        },
      },
    },
    paths: {
      "/api/companies": {
        get: {
          tags: ["Entreprises"],
          operationId: "searchCompanies",
          summary: "Chercher des entreprises",
          description: "Relaie l'API Recherche d'entreprises, 25 résultats par page, une heure de cache côté serveur.",
          parameters: [
            { name: "q", in: "query", required: true, description: "Raison sociale ou SIREN", schema: { type: "string" }, example: "dinum" },
            { name: "section", in: "query", description: "Section NAF (A à U)", schema: { type: "string" } },
            { name: "departement", in: "query", description: "Ex. 75, 2A, 974", schema: { type: "string" } },
            { name: "etat", in: "query", description: "A (active) ou C (cessée)", schema: { type: "string", enum: ["A", "C"] } },
            { name: "page", in: "query", description: "À partir de 1", schema: { type: "integer", minimum: 1 } },
          ],
          responses: {
            200: { description: "Les résultats", content: json(ref("SearchResult")) },
            400: fail("Paramètre q manquant"),
            429: {
              description: "L'API publique sature (7 requêtes par seconde)",
              headers: { "Retry-After": { description: "Secondes avant de réessayer", schema: { type: "integer" } } },
              content: json(ref("Error")),
            },
          },
        },
      },
      "/api/companies/{siren}": {
        get: {
          tags: ["Entreprises"],
          operationId: "getCompany",
          summary: "Une entreprise par son SIREN",
          parameters: [
            { name: "siren", in: "path", required: true, description: "9 chiffres", schema: { type: "string", pattern: "^\\d{9}$" }, example: SIREN_DINUM },
          ],
          responses: {
            200: { description: "L'entreprise", content: json(ref("Company")) },
            400: fail("SIREN invalide"),
            404: fail("Inconnue de l'API"),
            429: fail("L'API publique sature"),
          },
        },
      },
      "/api/notes": {
        get: {
          tags: ["Notes"],
          operationId: "listNotes",
          summary: "Mes notes sur une entreprise",
          description: "Uniquement les notes de l'utilisateur de la session, les plus récentes d'abord.",
          security: session,
          parameters: [
            { name: "siren", in: "query", required: true, description: "9 chiffres", schema: { type: "string", pattern: "^\\d{9}$" }, example: SIREN_DINUM },
          ],
          responses: {
            200: { description: "Les notes", content: json({ type: "array", items: ref("Note") }) },
            400: fail("SIREN invalide"),
            401: fail("Pas de session"),
          },
        },
        post: {
          tags: ["Notes"],
          operationId: "createNote",
          summary: "Ajouter une note privée",
          description: "L'auteur vient de la session : un authorId envoyé dans le body est ignoré.",
          security: session,
          requestBody: {
            required: true,
            content: json(noteInputSchema(), { siren: SIREN_DINUM, content: "Équipe solide, à revoir en janvier." }),
          },
          responses: {
            201: { description: "La note créée", content: json(ref("Note")) },
            400: fail("Note invalide : SIREN, texte vide ou de plus de 2 000 caractères"),
            401: fail("Pas de session"),
            404: fail("Entreprise inconnue de l'API"),
          },
        },
      },
      "/api/notes/{id}": {
        delete: {
          tags: ["Notes"],
          operationId: "deleteNote",
          summary: "Supprimer une de mes notes",
          description: "La condition sur l'auteur est dans la requête de suppression : impossible de supprimer la note d'un autre.",
          security: session,
          parameters: [{ name: "id", in: "path", required: true, description: "L'id rendu par le POST", schema: { type: "string" } }],
          responses: {
            204: { description: "Supprimée" },
            401: fail("Pas de session"),
            403: fail("La note appartient à quelqu'un d'autre"),
            404: fail("Note introuvable"),
          },
        },
      },
      "/api/follows": {
        get: {
          tags: ["Suivi"],
          operationId: "listFollows",
          summary: "Mes entreprises suivies",
          security: session,
          responses: {
            200: { description: "Les entreprises suivies", content: json({ type: "array", items: ref("FollowedCompany") }) },
            401: fail("Pas de session"),
          },
        },
      },
      "/api/session": {
        get: {
          tags: ["Session"],
          operationId: "getSession",
          summary: "Qui suis-je",
          security: session,
          responses: {
            200: { description: "L'utilisateur de la session", content: json(ref("User")) },
            401: fail("Pas de session, ou session expirée"),
          },
        },
      },
      "/api/health": {
        get: {
          tags: ["Service"],
          operationId: "health",
          summary: "Sonde de santé",
          description: "Interrogée par Coolify toutes les 5 secondes.",
          responses: { 200: { description: "Le serveur répond", content: json({ type: "object", properties: { ok: { type: "boolean" } } }) } },
        },
      },
      "/api/openapi": {
        get: {
          tags: ["Service"],
          operationId: "openapi",
          summary: "Ce document",
          responses: { 200: { description: "Le contrat OpenAPI 3.1", content: json({ type: "object" }) } },
        },
      },
    },
  };
}

export type OpenApiDocument = ReturnType<typeof buildOpenApi>;
