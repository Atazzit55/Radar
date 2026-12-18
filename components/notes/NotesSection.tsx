import { LockIcon } from "@/components/icons";
import { DeleteNoteButton } from "@/components/notes/DeleteNoteButton";
import { NoteForm } from "@/components/notes/NoteForm";
import { Badge } from "@/components/ui/Badge";
import { formatDateTime } from "@/lib/format";
import type { NoteView, SessionUser } from "@/lib/types";

type NotesSectionProps = {
  siren: string;
  user: SessionUser | null;
  notes: NoteView[];
};

/** Notes privées de l'utilisateur connecté sur cette entreprise. */
export function NotesSection({ siren, user, notes }: NotesSectionProps) {
  return (
    <section aria-labelledby="notes-title" className="flex flex-col gap-6">
      <div className="flex items-center justify-between gap-4 border-b border-outline-variant pb-2">
        <h2 id="notes-title" className="flex items-center gap-2 font-display text-headline">
          Notes privées
          {user && <Badge variant="neutral">{notes.length}</Badge>}
        </h2>
        {user && (
          <p className="flex items-center gap-1 text-label-sm text-on-surface-variant">
            <LockIcon />
            Visibles uniquement par {user.name}
          </p>
        )}
      </div>

      {!user ? (
        <p className="rounded-md border border-outline-variant bg-surface-low p-6 text-body text-on-surface-variant">
          Choisissez une session de démo, Alice ou Bob, pour écrire des notes.
        </p>
      ) : (
        <>
          <NoteForm siren={siren} />
          {notes.length === 0 ? (
            <div className="flex flex-col items-center gap-1 rounded-md border border-outline-variant bg-surface-low p-8 text-center">
              <p className="text-title">Aucune note pour {user.name}</p>
              <p className="text-body text-on-surface-variant">Les autres analystes ne verront pas vos notes.</p>
            </div>
          ) : (
            <ol className="flex flex-col gap-4">
              {notes.map((note) => (
                <li key={note.id}>
                  <article className="flex flex-col gap-4 rounded-md border border-outline-variant bg-surface-lowest p-6">
                    <header className="flex items-center justify-between gap-4">
                      <time
                        dateTime={note.createdAt.toISOString()}
                        className="font-mono text-mono text-on-surface-variant tabular-nums"
                      >
                        {formatDateTime(note.createdAt)}
                      </time>
                      <DeleteNoteButton noteId={note.id} />
                    </header>
                    <p className="max-w-prose whitespace-pre-line text-pretty text-body-lg">{note.content}</p>
                  </article>
                </li>
              ))}
            </ol>
          )}
        </>
      )}
    </section>
  );
}
