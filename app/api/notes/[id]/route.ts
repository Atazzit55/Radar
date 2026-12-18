import { NextResponse, type NextRequest } from "next/server";
import { prisma } from "@/lib/prisma";
import { getUserFromRequest } from "@/lib/session";

export async function DELETE(req: NextRequest, ctx: { params: Promise<{ id: string }> }) {
  const user = await getUserFromRequest(req);
  if (!user) return NextResponse.json({ error: "Session requise" }, { status: 401 });

  const { id } = await ctx.params;

  // Le propriétaire est dans la condition de suppression elle-même :
  // personne ne peut supprimer la note d'un autre en devinant son id (CA5).
  const { count } = await prisma.note.deleteMany({ where: { id, authorId: user.id } });
  if (count === 1) return new NextResponse(null, { status: 204 });

  // Rien supprimé : la note n'existe pas (404) ou elle est à quelqu'un d'autre (403).
  const exists = await prisma.note.findUnique({ where: { id }, select: { id: true } });
  return exists
    ? NextResponse.json({ error: "Cette note n'est pas à vous" }, { status: 403 })
    : NextResponse.json({ error: "Note introuvable" }, { status: 404 });
}
