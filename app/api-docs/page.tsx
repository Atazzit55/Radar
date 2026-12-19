import type { Metadata } from "next";
import { Suspense } from "react";
import { ApiExplorer } from "@/components/api-docs/ApiExplorer";
import { buildOpenApi } from "@/lib/openapi";
import { getCurrentUser } from "@/lib/session";

export const metadata: Metadata = { title: "API" };

export default function ApiDocsPage() {
  const spec = buildOpenApi();

  return (
    <>
      <header className="flex flex-col gap-2">
        <h1 className="font-display text-display text-on-surface">API</h1>
        <p className="max-w-prose text-body-lg text-on-surface-variant">
          Chaque route de Radar, avec ses paramètres et ses réponses. « Envoyer » fait la vraie requête, avec ton cookie
          de session : choisis Alice ou Bob dans le bandeau pour changer d&apos;utilisateur.
        </p>
        <p className="text-label-sm text-on-surface-variant">
          Le contrat :{" "}
          <a href="/api/openapi" className="font-mono text-primary underline underline-offset-2">
            /api/openapi
          </a>{" "}
          (OpenAPI 3.1, importable dans Postman ou Insomnia).
        </p>
      </header>

      {/* La session se lit à chaque requête : sous Suspense, comme partout ailleurs (Cache Components). */}
      <Suspense fallback={<SessionLine>Lecture de la session…</SessionLine>}>
        <CurrentSession />
      </Suspense>

      <ApiExplorer spec={spec} />
    </>
  );
}

async function CurrentSession() {
  const user = await getCurrentUser();
  return (
    <SessionLine>
      {user ? (
        <>
          Les requêtes partent avec la session de <strong className="font-semibold text-on-surface">{user.name}</strong>.
        </>
      ) : (
        <>Aucune session : les routes marquées « session » répondront 401.</>
      )}
    </SessionLine>
  );
}

function SessionLine({ children }: { children: React.ReactNode }) {
  return (
    <p className="rounded-sm border border-outline-variant bg-surface-lowest px-4 py-2 text-body text-on-surface-variant">
      {children}
    </p>
  );
}
