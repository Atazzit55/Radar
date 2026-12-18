import { afterAll, beforeEach, describe, expect, it } from "vitest";
import { DELETE } from "@/app/api/notes/[id]/route";
import { prisma } from "@/lib/prisma";
import { deleteNote, params, resetDb, seedCompany, signIn } from "./helpers";

beforeEach(resetDb);
afterAll(() => prisma.$disconnect());

/** Alice, Bob, et une note écrite par Alice. */
async function aliceHasANote() {
  const alice = await signIn("Alice");
  const bob = await signIn("Bob");
  const company = await seedCompany();
  const note = await prisma.note.create({
    data: { siren: company.siren, content: "Note privée d'Alice", authorId: alice.user.id },
  });
  return { alice, bob, note };
}

describe("DELETE /api/notes/[id]", () => {
  it("CA3 · sans session : 401, la note est toujours là", async () => {
    const { note } = await aliceHasANote();

    const res = await DELETE(deleteNote(note.id), params({ id: note.id }));

    expect(res.status).toBe(401);
    expect(await prisma.note.count()).toBe(1);
  });

  it("CA5 · Bob supprime la note d'Alice : 403, la note est toujours là", async () => {
    const { bob, note } = await aliceHasANote();

    const res = await DELETE(deleteNote(note.id, bob.cookie), params({ id: note.id }));

    expect(res.status).toBe(403);
    expect(await prisma.note.findUnique({ where: { id: note.id } })).not.toBeNull();
  });

  it("CA6 · Alice supprime sa note : 204, puis 404 la deuxième fois", async () => {
    const { alice, note } = await aliceHasANote();

    const first = await DELETE(deleteNote(note.id, alice.cookie), params({ id: note.id }));
    expect(first.status).toBe(204);
    expect(await prisma.note.count()).toBe(0);

    const second = await DELETE(deleteNote(note.id, alice.cookie), params({ id: note.id }));
    expect(second.status).toBe(404);
  });
});
