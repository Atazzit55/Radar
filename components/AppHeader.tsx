import { Suspense } from "react";
import { login } from "@/app/actions";
import { NavLinks } from "@/components/NavLinks";
import { DEMO_USERS } from "@/lib/demo-users";
import { getCurrentUser } from "@/lib/session";

const PILL = "rounded-sm px-3 py-0.5 font-display text-[13px] uppercase tracking-[0.12em] transition-colors duration-100";
const PILL_ON = `${PILL} bg-surface text-primary`;
const PILL_OFF = `${PILL} border border-white/50 text-white hover:bg-white/15`;

/**
 * Deux étages : un bandeau bleu avec le sélecteur de session, puis la navigation.
 * Seul le sélecteur lit le cookie : il est sous Suspense, le reste est statique.
 */
export function AppHeader() {
  return (
    <header className="sticky top-0 z-20">
      <div className="bg-primary text-white">
        <div className="mx-auto flex max-w-5xl items-center justify-center gap-4 px-6 py-2">
          <span className="font-display text-[13px] uppercase tracking-[0.12em]">Session de démo</span>
          <Suspense fallback={<SessionSwitcherView current={null} />}>
            <SessionSwitcher />
          </Suspense>
        </div>
      </div>
      <div className="border-b border-primary bg-surface">
        <NavLinks />
      </div>
    </header>
  );
}

async function SessionSwitcher() {
  const user = await getCurrentUser();
  return <SessionSwitcherView current={user?.name ?? null} />;
}

/** Chaque bouton envoie son nom à la Server Action `login`, qui pose le cookie de session. */
function SessionSwitcherView({ current }: { current: string | null }) {
  return (
    <form action={login} role="group" aria-label="Changer d'utilisateur de démo" className="flex items-center gap-2">
      {DEMO_USERS.map((name) => (
        <button
          key={name}
          type="submit"
          name="name"
          value={name}
          aria-pressed={current === name}
          className={current === name ? PILL_ON : PILL_OFF}
        >
          {name}
        </button>
      ))}
    </form>
  );
}
