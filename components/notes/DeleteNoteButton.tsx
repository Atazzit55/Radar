"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { Button } from "@/components/ui/Button";

export function DeleteNoteButton({ noteId }: { noteId: string }) {
  const router = useRouter();
  const [pending, setPending] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function remove() {
    setPending(true);
    setError(null);
    try {
      const response = await fetch(`/api/notes/${noteId}`, { method: "DELETE" });
      if (response.status === 204 || response.status === 404) {
        router.refresh(); // 404 : déjà supprimée ailleurs, on rafraîchit quand même
        return;
      }
      setError(response.status === 403 ? "Cette note n'est pas à vous." : "Suppression impossible.");
    } catch {
      setError("Suppression impossible.");
    } finally {
      setPending(false);
    }
  }

  return (
    <div className="flex items-center gap-2">
      {error && (
        <span role="alert" className="text-label-sm text-error">
          {error}
        </span>
      )}
      <Button variant="danger" size="sm" onClick={remove} disabled={pending} aria-busy={pending}>
        {pending ? "Suppression…" : "Supprimer"}
      </Button>
    </div>
  );
}
