import { NextRequest } from "next/server";
import { prisma } from "@/lib/prisma";

/** Vide toutes les tables : chaque test part d'une base vide. */
export async function resetDb() {
  await prisma.$executeRaw`TRUNCATE "Note", "Follow", "Session", "Company", "User" CASCADE`;
}

/** Crée un utilisateur et une session valide, et renvoie l'en-tête cookie à envoyer. */
export async function signIn(name: string) {
  const user = await prisma.user.create({ data: { name } });
  const token = `jeton-de-test-${name}`;
  await prisma.session.create({
    data: { id: token, userId: user.id, expiresAt: new Date(Date.now() + 60 * 60 * 1000) },
  });
  return { user, cookie: `session=${token}` };
}

/** Une entreprise en base, nécessaire avant d'y attacher une note. */
export async function seedCompany(siren = "130025265") {
  return prisma.company.create({
    data: { siren, name: "DIRECTION INTERMINISTERIELLE DU NUMERIQUE", state: "ACTIVE" },
  });
}

export function postNote(body: unknown, cookie?: string) {
  return new NextRequest("http://localhost/api/notes", {
    method: "POST",
    headers: { "content-type": "application/json", ...(cookie ? { cookie } : {}) },
    body: JSON.stringify(body),
  });
}

export function deleteNote(id: string, cookie?: string) {
  return new NextRequest(`http://localhost/api/notes/${id}`, {
    method: "DELETE",
    headers: cookie ? { cookie } : {},
  });
}

/** Le second argument des route handlers dynamiques : params est une Promise depuis Next 15. */
export function params<T>(value: T) {
  return { params: Promise.resolve(value) };
}
