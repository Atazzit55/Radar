import type { CompanyState } from "@/app/generated/prisma/client";
import type { ReactNode } from "react";

type Variant = "active" | "ceased" | "neutral";

const VARIANTS: Record<Variant, { badge: string; dot: string }> = {
  active: { badge: "bg-status-active text-on-status-active", dot: "bg-on-status-active" },
  ceased: { badge: "bg-status-ceased text-on-status-ceased", dot: "bg-on-status-ceased" },
  neutral: { badge: "bg-status-neutral text-on-status-neutral", dot: "bg-on-status-neutral" },
};

type BadgeProps = {
  variant: Variant;
  children: ReactNode;
  /** Pastille avant le texte ; affichée par défaut sauf pour `neutral`. */
  dot?: boolean;
};

export function Badge({ variant, children, dot = variant !== "neutral" }: BadgeProps) {
  const style = VARIANTS[variant];
  return (
    <span
      className={`inline-flex items-center gap-1 whitespace-nowrap rounded-full px-2 py-0.5 text-label-sm tabular-nums ${style.badge}`}
    >
      {dot && <span aria-hidden="true" className={`size-1.5 rounded-full ${style.dot}`} />}
      {children}
    </span>
  );
}

/** L'état administratif d'une entreprise, traduit en badge. */
export function StateBadge({ state }: { state: CompanyState }) {
  return state === "ACTIVE" ? <Badge variant="active">Active</Badge> : <Badge variant="ceased">Cessée</Badge>;
}
