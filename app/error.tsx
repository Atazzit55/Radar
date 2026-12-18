"use client"; // une frontière d'erreur est forcément un Client Component

import { AlertIcon } from "@/components/icons";
import { Button } from "@/components/ui/Button";

export default function ErrorPage({ retry }: { error: Error & { digest?: string }; retry: () => void }) {
  return (
    <div
      role="alert"
      className="flex flex-wrap items-center justify-between gap-4 rounded-md border border-error bg-error-container px-6 py-4 text-on-error-container"
    >
      <p className="flex items-center gap-2 text-body">
        <AlertIcon className="size-5 shrink-0" />
        Une erreur inattendue est survenue. Les données n&apos;ont pas pu être chargées.
      </p>
      <Button variant="secondary" size="sm" onClick={() => retry()}>
        Réessayer
      </Button>
    </div>
  );
}
