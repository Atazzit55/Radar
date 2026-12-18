"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { Suspense } from "react";
import { RadarMark } from "@/components/icons";

type NavItem = { href: string; label: string; isActive: (path: string) => boolean };

const LINKS: Record<"left" | "right", NavItem> = {
  left: { href: "/", label: "Mes entreprises", isActive: (path) => path === "/" },
  right: { href: "/search", label: "Recherche", isActive: (path) => path.startsWith("/search") },
};

const LINK =
  "font-display text-[15px] uppercase tracking-[0.12em] text-primary underline-offset-[7px] decoration-2 " +
  "transition-colors duration-100 hover:underline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-primary";

/**
 * Barre de navigation en trois colonnes : un lien à gauche, le logo au centre, un lien à droite.
 * Le chemin courant n'est connu qu'à la requête sur les routes dynamiques (/companies/[siren]) :
 * sous Cache Components, le hook doit être sous Suspense. En attendant, aucun lien n'est actif.
 */
export function NavLinks() {
  return (
    <Suspense fallback={<NavBar pathname={null} />}>
      <ActiveNavBar />
    </Suspense>
  );
}

function ActiveNavBar() {
  return <NavBar pathname={usePathname()} />;
}

function NavLink({ link, pathname }: { link: NavItem; pathname: string | null }) {
  const active = pathname !== null && link.isActive(pathname);
  return (
    <Link href={link.href} aria-current={active ? "page" : undefined} className={`${LINK} ${active ? "underline" : ""}`}>
      {link.label}
    </Link>
  );
}

function NavBar({ pathname }: { pathname: string | null }) {
  return (
    <nav
      aria-label="Navigation principale"
      className="mx-auto grid max-w-5xl grid-cols-[1fr_auto_1fr] items-center gap-4 px-6 py-5"
    >
      <div className="justify-self-start">
        <NavLink link={LINKS.left} pathname={pathname} />
      </div>
      <Link
        href="/"
        aria-label="Radar, accueil"
        className="flex flex-col items-center gap-1 text-primary focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-primary"
      >
        <RadarMark className="size-10" />
        <span className="font-display text-[13px] font-bold uppercase leading-none tracking-[0.3em]">Radar</span>
      </Link>
      <div className="justify-self-end">
        <NavLink link={LINKS.right} pathname={pathname} />
      </div>
    </nav>
  );
}
