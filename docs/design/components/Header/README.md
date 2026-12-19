# Header

L'en-tête de toutes les pages, en deux bandes, collé en haut de la fenêtre.

1. **Bandeau de session** : fond `primary`, texte `on-primary`. « Session de démo » en Oswald 13 px, capitales, approche 0.12em, puis deux pastilles Alice et Bob (`radius-sm`, bordure blanche). La session active est pleine (fond `on-primary`, texte `primary`) et porte `aria-pressed="true"`.
2. **Navigation** : trois colonnes égales sur fond `surface`, filet `hairline` en `primary` dessous. « Mes entreprises » à gauche, le logo au centre, « Recherche » à droite, en style `overline` (Oswald 13 px gras, capitales, approche 0.3em). La page active est soulignée de 2 px et porte `aria-current="page"`.

Le logo : un cercle, un secteur de balayage plein et un écho carré (fichier `assets/Logos/radar-mark.svg`), toujours en `primary`, au-dessus du mot RADAR.

Dans le code : `components/AppHeader.tsx` (Server Component : il lit la session) et `components/NavLinks.tsx` (Client Component : il lit l'URL avec `usePathname`).
