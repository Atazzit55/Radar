import { NextResponse, type NextRequest } from "next/server";
import { prisma } from "@/lib/prisma";
import { getUserFromRequest } from "@/lib/session";

/** Les entreprises suivies par l'utilisateur de la session, les plus récentes d'abord. */
export async function GET(req: NextRequest) {
  const user = await getUserFromRequest(req);
  if (!user) return NextResponse.json({ error: "Session requise" }, { status: 401 });

  // Une seule requête : les suivis avec leur entreprise (include), filtrés sur l'utilisateur.
  const follows = await prisma.follow.findMany({
    where: { userId: user.id },
    orderBy: { createdAt: "desc" },
    include: {
      company: {
        select: {
          siren: true, name: true, state: true, section: true, nafCode: true,
          createdOn: true, headcountRange: true, postalCode: true, city: true,
        },
      },
    },
  });
  return NextResponse.json(follows.map((f) => ({ ...f.company, followedAt: f.createdAt })));
}
