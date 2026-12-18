import { afterAll, beforeEach, describe, expect, it, vi } from "vitest";
import { POST } from "@/app/api/notes/route";
import { prisma } from "@/lib/prisma";
import { postNote, resetDb, signIn } from "./helpers";
import { DINUM } from "./sirene-mock";

// Ces tests vérifient les règles des notes, pas l'API publique : on la remplace.
vi.mock("@/lib/sirene", () => import("./sirene-mock"));

beforeEach(resetDb);
afterAll(() => prisma.$disconnect());

describe("POST /api/notes", () => {
  it("CA3 · sans session : 401, rien en base", async () => {
    const res = await POST(postNote({ siren: DINUM.siren, content: "Équipe solide" }));

    expect(res.status).toBe(401);
    expect(await prisma.note.count()).toBe(0);
  });

  it.each([
    ["1 caractère", "a"],
    ["2 000 caractères", "a".repeat(2000)],
  ])("CA1 · note de %s : 201, enregistrée au nom d'Alice", async (_, content) => {
    const alice = await signIn("Alice");

    const res = await POST(postNote({ siren: DINUM.siren, content }, alice.cookie));

    expect(res.status).toBe(201);
    const notes = await prisma.note.findMany();
    expect(notes).toHaveLength(1);
    expect(notes[0]).toMatchObject({ siren: DINUM.siren, content, authorId: alice.user.id });
  });

  it("CA4 · l'authorId envoyé par le client est ignoré", async () => {
    const alice = await signIn("Alice");
    const bob = await signIn("Bob");

    const res = await POST(
      postNote({ siren: DINUM.siren, content: "Je me fais passer pour Bob", authorId: bob.user.id }, alice.cookie),
    );

    expect(res.status).toBe(201);
    const note = await prisma.note.findFirstOrThrow();
    expect(note.authorId).toBe(alice.user.id);
  });

  it.each([
    ["vide", ""],
    ["faite d'espaces", "   "],
    ["de 2 001 caractères", "a".repeat(2001)],
  ])("CA2 · note %s : 400, rien en base", async (_, content) => {
    const alice = await signIn("Alice");

    const res = await POST(postNote({ siren: DINUM.siren, content }, alice.cookie));

    expect(res.status).toBe(400);
    expect(await prisma.note.count()).toBe(0);
  });

  it("400 si le SIREN n'a pas 9 chiffres", async () => {
    const alice = await signIn("Alice");

    const res = await POST(postNote({ siren: "1234", content: "Note" }, alice.cookie));

    expect(res.status).toBe(400);
  });

  it("404 si l'API ne connaît pas le SIREN", async () => {
    const alice = await signIn("Alice");

    const res = await POST(postNote({ siren: "000000000", content: "Note" }, alice.cookie));

    expect(res.status).toBe(404);
    expect(await prisma.note.count()).toBe(0);
  });
});
