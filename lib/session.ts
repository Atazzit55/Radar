import { randomBytes } from "node:crypto";
import { io } from "next/cache";
import { cookies } from "next/headers";
import type { NextRequest } from "next/server";
import { prisma } from "@/lib/prisma";

export const SESSION_COOKIE = "session";
const SEVEN_DAYS_MS = 7 * 24 * 60 * 60 * 1000;

export type SessionUser = { id: string; name: string };

/** Ouvre une session de démo. L'utilisateur est créé à sa première connexion. */
export async function createSession(name: string) {
  const user = await prisma.user.upsert({ where: { name }, update: {}, create: { name } });
  const token = randomBytes(32).toString("base64url"); // 32 octets aléatoires : impossible à deviner
  const expiresAt = new Date(Date.now() + SEVEN_DAYS_MS);
  await prisma.session.create({ data: { id: token, userId: user.id, expiresAt } });
  return { token, expiresAt };
}

/** Retrouve l'utilisateur d'un jeton, ou null si le jeton est absent, inconnu ou expiré. */
async function userFromToken(token: string | undefined): Promise<SessionUser | null> {
  if (!token) return null;
  // Lire la base est une entrée-sortie : jamais pendant un prérendu.
  // Sinon, l'ouverture d'une connexion Postgres (son tirage aléatoire) bloque la route.
  await io();
  const session = await prisma.session.findUnique({
    where: { id: token },
    select: { expiresAt: true, user: { select: { id: true, name: true } } },
  });
  if (!session || session.expiresAt <= new Date()) return null;
  return session.user;
}

/** Pour les Server Components et les Server Actions. */
export async function getCurrentUser() {
  const store = await cookies();
  return userFromToken(store.get(SESSION_COOKIE)?.value);
}

/** Pour les route handlers : le cookie est lu sur la requête, ce qui permet de les tester directement. */
export function getUserFromRequest(req: NextRequest) {
  return userFromToken(req.cookies.get(SESSION_COOKIE)?.value);
}
