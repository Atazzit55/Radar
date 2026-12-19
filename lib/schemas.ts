import { z } from "zod";

/** Un SIREN : 9 chiffres. Partagé par les routes et par la doc OpenAPI. */
export const Siren = z.string().regex(/^\d{9}$/);

// Seuls siren et content sont gardés : un authorId envoyé par le client disparaît ici (CA4).
export const NoteInput = z.object({
  siren: Siren,
  content: z.string().trim().min(1).max(2000),
});
