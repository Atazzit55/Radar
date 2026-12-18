"use server";

import { refresh } from "next/cache";
import { cookies } from "next/headers";
import { isDemoUser } from "@/lib/demo-users";
import { followCompany, unfollowCompany } from "@/lib/follows";
import { isSiren } from "@/lib/format";
import { createSession, getCurrentUser, SESSION_COOKIE } from "@/lib/session";
import { getCompany } from "@/lib/sirene";

/** Ouvre une session de démo. Le nom vient du bouton cliqué, validé contre la liste. */
export async function login(formData: FormData) {
  const name = formData.get("name");
  if (!isDemoUser(name)) return;

  const session = await createSession(name);
  const store = await cookies();
  store.set(SESSION_COOKIE, session.token, {
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    path: "/",
    expires: session.expiresAt,
  });
  refresh();
}

/** Suit une entreprise. L'utilisateur vient de la session, jamais du formulaire. */
export async function follow(siren: string) {
  if (!isSiren(siren)) return;
  const user = await getCurrentUser();
  if (!user) return;

  const company = await getCompany(siren);
  if (!company) return;

  await followCompany(user.id, company);
  refresh();
}

/** Ne plus suivre une entreprise. Même règle que follow : l'utilisateur vient de la session. */
export async function unfollow(siren: string) {
  if (!isSiren(siren)) return;
  const user = await getCurrentUser();
  if (!user) return;

  await unfollowCompany(user.id, siren);
  refresh();
}
