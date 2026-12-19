import { NextResponse, type NextRequest } from "next/server";
import { getUserFromRequest } from "@/lib/session";

/** Qui suis-je : l'utilisateur du cookie de session. */
export async function GET(req: NextRequest) {
  const user = await getUserFromRequest(req);
  if (!user) return NextResponse.json({ error: "Session requise" }, { status: 401 });
  return NextResponse.json(user);
}
