import { NextResponse, type NextRequest } from "next/server";
import { parseSearchParams } from "@/lib/search-params";
import { RateLimitError, searchCompanies } from "@/lib/sirene";

/** Relais de la recherche : mêmes filtres que la page /search, lus dans l'URL. */
export async function GET(req: NextRequest) {
  const filters = parseSearchParams(Object.fromEntries(req.nextUrl.searchParams));
  if (!filters.q) return NextResponse.json({ error: "Le paramètre q est requis" }, { status: 400 });

  try {
    return NextResponse.json(await searchCompanies(filters));
  } catch (error) {
    if (error instanceof RateLimitError) {
      // On transmet le délai de l'API publique au client, pour qu'il sache quand réessayer.
      return NextResponse.json(
        { error: error.message },
        { status: 429, headers: { "Retry-After": String(error.retryAfter) } },
      );
    }
    throw error;
  }
}
