"use client";
 
import { useEffect, useState } from "react";
import { CheckIcon, CopyIcon } from "@/components/icons";
 
export function CopySirenButton({ siren }: { siren: string }) {
  // Moment du dernier clic réussi (0 = rien de copié) : chaque clic donne une valeur nouvelle.
  const [copiedAt, setCopiedAt] = useState(0);
  const copied = copiedAt !== 0;
 
  // Synchronise un minuteur (hors de React) avec l'état : la coche disparaît 1,2 s après le dernier clic.
  useEffect(() => {
    if (copiedAt === 0) return;
    const timer = setTimeout(() => setCopiedAt(0), 1200);
    return () => clearTimeout(timer); // nouveau clic ou bouton démonté : on annule l'ancien minuteur
  }, [copiedAt]);
 
  async function copy() {
    try {
      await navigator.clipboard.writeText(siren);
      setCopiedAt(Date.now());
    } catch {
      // Presse-papiers refusé (contexte non sécurisé) : on ne fait rien.
    }
  }
 
  return (
    <button
      type="button"
      onClick={copy}
      aria-label="Copier le SIREN"
      className="inline-flex items-center rounded-sm p-1 text-on-surface-variant transition-colors duration-100 hover:bg-surface-container hover:text-on-surface focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary"
    >
      {copied ? <CheckIcon /> : <CopyIcon />}
      <span role="status" className="sr-only">
        {copied ? "SIREN copié" : ""}
      </span>
    </button>
  );
}
 
