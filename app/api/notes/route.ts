import { NextResponse, type NextRequest } from "next/server";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { getUserFromRequest } from "@/lib/session";
import { getCompany } from "@/lib/sirene";

// Seuls siren et content sont gardés : un authorId envoyé par le client disparaît ici (CA4).
const NoteInput = z.object({
  siren: z.string().regex(/^\d{9}$/),
  content: z.string().trim().min(1).max(2000),
});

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
