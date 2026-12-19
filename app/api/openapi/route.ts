import { buildOpenApi } from "@/lib/openapi";

/** Le contrat de l'API, importable dans Postman, Insomnia ou Scalar. */
export function GET() {
  return Response.json(buildOpenApi());
}
