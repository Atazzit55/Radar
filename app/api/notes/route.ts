import { NextResponse, type NextRequest } from "next/server";
import { prisma } from "@/lib/prisma";
import { NoteInput, Siren } from "@/lib/schemas";
import { getUserFromRequest } from "@/lib/session";
import { getCompany } from "@/lib/sirene";

/** Les notes de l'utilisateur de la session sur une entreprise, les plus récentes d'abord. */
export async function GET(req: NextRequest) {
  const user = await getUserFromRequest(req);
  if (!user) return NextResponse.json({ error: "Session requise" }, { status: 401 });

  const siren = Siren.safeParse(req.nextUrl.searchParams.get("siren"));
  if (!siren.success) return NextResponse.json({ error: "SIREN invalide" }, { status: 400 });

  // L'auteur est dans la condition : on ne lit jamais les notes d'un autre (CA12).
  const notes = await prisma.note.findMany({
    where: { siren: siren.data, authorId: user.id },
    orderBy: { createdAt: "desc" },
    select: { id: true, siren: true, content: true, createdAt: true },
  });
  return NextResponse.json(notes);
}

export async function POST(req: NextRequest) {
  const user = await getUserFromRequest(req);
  if (!user) return NextResponse.json({ error: "Session requise" }, { status: 401 });

  const parsed = NoteInput.safeParse(await req.json().catch(() => null));
  if (!parsed.success) {
    return NextResponse.json({ error: "Note invalide", issues: parsed.error.issues }, { status: 400 });
  }
  const { siren, content } = parsed.data;

  const company = await getCompany(siren);
  if (!company) return NextResponse.json({ error: "Entreprise introuvable" }, { status: 404 });

  // Company est un cache de l'API : on l'écrit quand quelqu'un l'annote.
  // Les deux écritures sont dans une transaction : pas d'entreprise enregistrée sans sa note.
  const [, note] = await prisma.$transaction([
    prisma.company.upsert({ where: { siren }, create: company, update: company }),
    prisma.note.create({ data: { siren, content, authorId: user.id } }),
  ]);

  return NextResponse.json(note, { status: 201 });
}
