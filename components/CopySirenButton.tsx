"use client";

import { useState } from "react";
import { CheckIcon, CopyIcon } from "@/components/icons";

export function CopySirenButton({ siren }: { siren: string }) {
  const [copied, setCopied] = useState(false);

  async function copy() {
    try {
      await navigator.clipboard.writeText(siren);
      setCopied(true);
      setTimeout(() => setCopied(false), 1200);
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
