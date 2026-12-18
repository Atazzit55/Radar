"use client";

import { useRouter } from "next/navigation";
import { useState, type FormEvent } from "react";
import { Button } from "@/components/ui/Button";

const MAX = 2000;

/** Messages affichés selon le code HTTP renvoyé par POST /api/notes. */
function messageFor(status: number) {
  if (status === 400) return "La note doit faire entre 1 et 2 000 caractères.";
  if (status === 401) return "Votre session a expiré : choisissez Alice ou Bob.";
  if (status === 404) return "Cette entreprise est introuvable.";
  return "La note n'a pas pu être enregistrée. Réessayez.";
}

export function NoteForm({ siren }: { siren: string }) {
  const router = useRouter();
  const [content, setContent] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [pending, setPending] = useState(false);

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!content.trim()) {
      setError("La note ne peut pas être vide.");
      return;
    }
    setPending(true);
    setError(null);
    try {
      // Pas d'identifiant d'auteur dans le body : le serveur le lit dans la session.
      const response = await fetch("/api/notes", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ siren, content }),
      });
      if (response.status !== 201) {
        setError(messageFor(response.status));
        return;
      }
      setContent("");
      router.refresh(); // le Server Component relit les notes en base
    } catch {
      setError(messageFor(0));
    } finally {
      setPending(false);
    }
  }

  return (
    <form
      onSubmit={submit}
      className="flex flex-col gap-4 rounded-md border border-outline-variant bg-surface-lowest p-6"
    >
      <label className="flex flex-col gap-1">
        <span className="flex items-center justify-between gap-2">
          <span className="text-label">Nouvelle note privée</span>
          <span className="font-mono text-mono text-on-surface-variant tabular-nums">
            {content.length.toLocaleString("fr-FR")} / 2 000
          </span>
        </span>
        <textarea
          name="content"
          rows={3}
          maxLength={MAX}
          value={content}
          onChange={(event) => setContent(event.target.value)}
          placeholder="Thèse d'investissement, équipe, signaux faibles…"
          aria-describedby="note-hint"
          aria-invalid={error ? true : undefined}
          className="w-full rounded-sm border border-outline-variant bg-surface-lowest px-4 py-2 text-body placeholder:text-on-surface-variant focus:border-primary focus:outline-none focus:ring-1 focus:ring-primary"
        />
        <span id="note-hint" className="text-label-sm text-on-surface-variant">
          Enregistrée au nom de la session active · 1 à 2 000 caractères
        </span>
      </label>
      <div className="flex items-center justify-between gap-4">
        <p role="alert" className="text-label-sm text-error">
          {error}
        </p>
        <Button type="submit" disabled={pending} aria-busy={pending}>
          {pending ? "Enregistrement…" : "Ajouter la note"}
        </Button>
      </div>
    </form>
  );
}
