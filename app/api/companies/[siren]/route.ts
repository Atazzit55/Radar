import { NextResponse, type NextRequest } from "next/server";
import { Siren } from "@/lib/schemas";
import { getCompany, RateLimitError } from "@/lib/sirene";

/** Une entreprise par son SIREN, depuis l'API publique. */
export async function GET(_req: NextRequest, ctx: { params: Promise<{ siren: string }> }) {
  const { siren } = await ctx.params;
  if (!Siren.safeParse(siren).success) return NextResponse.json({ error: "SIREN invalide" }, { status: 400 });

  try {
    const company = await getCompany(siren);
    if (!company) return NextResponse.json({ error: "Entreprise introuvable" }, { status: 404 });
    return NextResponse.json(company);
  } catch (error) {
    if (error instanceof RateLimitError) {
      return NextResponse.json(
        { error: error.message },
        { status: 429, headers: { "Retry-After": String(error.retryAfter) } },
      );
    }
    throw error;
  }
}
