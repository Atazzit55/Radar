# Radar

Le design system de Radar, l'application de suivi d'entreprises françaises. Il décrit ce qui est déjà en production : les valeurs viennent de `app/globals.css` (bloc `@theme` de Tailwind CSS 4) et des composants de `components/`.

Les écrans de l'application : [`../pages/`](../pages/README.md). Les flux de données : [`../ARCHITECTURE.md`](../ARCHITECTURE.md). Les composants : [`components/`](components/), chacun avec son guide et un aperçu HTML.

## Principes

- **Bleu Klein sur papier.** Une seule teinte forte, `primary` (#0000f2), sur un fond papier `surface` (#f2f2f2). L'encre du texte est un bleu nuit, `on-surface` (#000091), pas du noir. Le reste est neutre, sauf les états (badges, erreurs).
- **Des filets, pas des ombres.** Les surfaces se séparent par une bordure `hairline` en `outline-variant` et par le blanc posé sur le papier. Aucune ombre portée.
- **Presque carré.** Rayons de 2 px (`radius-sm`) et 3 px (`radius-md`). Seuls les badges sont ronds (`radius-full`).
- **Trois voix typographiques.** Oswald pour ce qui se crie (titres, navigation en capitales), Mona Sans pour ce qui se lit, Red Hat Mono pour ce qui se compare chiffre par chiffre (SIREN, NAF, dates).
- **Le radar reste derrière.** Le fond animé occupe un quart de cercle dans le coin bas-droit : le centre de l'écran, où l'on lit, reste calme.

## Couleur

| Rôle | Tokens |
| --- | --- |
| Marque et action | `primary`, `primary-container` au survol, `on-primary` dessus |
| Texte | `on-surface` pour le texte principal, `on-surface-variant` pour le secondaire |
| Surfaces | `surface` (papier), `surface-lowest` (panneaux, champs), `surface-low` (en-têtes de tableau, survols), `surface-container` et `surface-high` |
| Bordures | `outline-variant` partout, `primary` pour le cadre principal et le filet sous la navigation |
| États | `status-active` et `status-ceased` avec leurs `on-` ; `error`, `error-container`, `on-error-container` |
| Radar | `radar-target`, la cible rouge du fond, réservée au fond |

Un seul thème clair : l'application n'a pas de mode sombre.

## Typographie

| Style | Police | Taille / interligne | Usage |
| --- | --- | --- | --- |
| `display` | Oswald 700 | 36 / 44 | Titre de page |
| `headline` | Oswald 600 | 18 / 26 | Titre de section |
| `overline` | Oswald 700, capitales, approche 0.3em | 13 / 16 | Navigation, mot RADAR |
| `title` | Mona Sans 600 | 15 / 22 | Nom d'entreprise, titre d'un état vide |
| `body-lg` | Mona Sans 400 | 15 / 24 | Introduction, contenu d'une note |
| `body` | Mona Sans 400 | 14 / 22 | Texte courant, cellules, champs |
| `label` | Mona Sans 600 | 14 / 20 | Boutons md |
| `label-sm` | Mona Sans 500, approche 0.2px | 12 / 16 | Libellés, en-têtes de tableau, badges, sources |
| `mono` | Red Hat Mono 500 | 13 / 20 | SIREN, NAF, codes postaux, dates, compteurs |

Les trois familles viennent de Google Fonts, chargées par `next/font` dans `app/layout.tsx`. Les nombres prennent des chiffres tabulaires (`tabular-nums`) pour s'aligner en colonne.

## Espacement, rayons, mise en page

- Échelle de 4 px (`space-1` à `space-8`). Panneaux et page : `space-6`. Champs d'un formulaire : `space-4`. Icône et texte : `space-2`.
- Le cadre principal mesure au plus `container-max` (64rem, soit 1 024 px), centré, avec un padding `space-6`.
- Les tableaux larges défilent dans leur boîte, et les boutons ne passent jamais à la ligne.

## Le fond radar

Un radar en quart de cercle, ancré au coin inférieur droit de la fenêtre, en CSS pur :

- 6 anneaux tous les 10vmax, un sur deux en pointillé, en `primary` à 32 % ; 7 rayons à 12 %.
- Un faisceau en dégradé conique qui balaie de -95° à 5° en 9 s, aller-retour.
- 7 contacts carrés de 6 px qui émettent une onde toutes les 3,2 s.
- 5 cibles rouges (`radar-target`) qui se verrouillent l'une après l'autre, une toutes les 3,2 s, sur un cycle de 16 s.
- **Mouvement réduit** (`prefers-reduced-motion`) : tout s'arrête, le faisceau reste à -45° et la première cible reste affichée.

## Icônes

Des SVG en ligne, grille de 24, trait de 1,75, extrémités arrondies, couleur `currentColor`, affichés à 16 px. Décoratives : `aria-hidden="true"`. Seules dans un bouton : un `aria-label` sur le bouton. Jamais d'emoji.

## Accessibilité

- Contrastes mesurés : `on-surface` sur `surface` 13,3:1 ; `on-surface-variant` sur `surface` 9,1:1 ; `on-primary` sur `primary` 9,2:1 ; badges 8,2 à 8,3:1 ; `on-error-container` 7,2:1.
- **À surveiller** : `outline-variant` ne donne que 1,9:1 sur blanc, sous les 3:1 recommandés pour la bordure d'un champ. Voir Field.
- `radar-target` (3,2:1 sur papier) ne sert jamais à du texte.
- La navigation marque la page active avec `aria-current="page"`, la session active avec `aria-pressed="true"`.

## Dans le code

Chaque token est une variable du bloc `@theme` de `app/globals.css`, donc une classe Tailwind : `bg-primary`, `text-on-surface`, `border-outline-variant`, `rounded-sm`, `text-label-sm`, `font-display`… Pour changer une couleur partout, on change sa ligne dans `@theme`.
