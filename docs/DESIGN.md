# Design system de Radar

<img src="images/design/cover.png" alt="Radar : bleu Klein sur papier">

Ce qui est en production, décrit en un seul endroit. Les valeurs viennent du bloc `@theme` de `app/globals.css` (Tailwind CSS 4) : chaque token y est une variable, donc une classe (`bg-primary`, `text-on-surface`, `rounded-sm`, `text-label-sm`, `font-display`…).

## Principes

- **Bleu Klein sur papier.** Une seule teinte forte, `primary` (#0000F2), sur un fond papier `surface` (#F2F2F2). Le texte est en bleu nuit, `on-surface` (#000091), pas en noir.
- **Des filets, pas des ombres.** Les surfaces se séparent par une bordure de 1 px en `outline-variant`, et par le blanc posé sur le papier.
- **Presque carré.** Rayons de 2 et 3 px ; seuls les badges sont ronds.
- **Trois voix typographiques.** Oswald pour ce qui se crie, Mona Sans pour ce qui se lit, Red Hat Mono pour ce qui se compare chiffre par chiffre.
- **Le radar reste derrière.** Le fond animé tient dans le coin bas-droit : le centre de l'écran, où l'on lit, reste calme.

## Couleurs

<img src="images/design/couleurs.png" alt="Les 21 couleurs de Radar, rangées par rôle">

| Token | Valeur | Usage |
| --- | --- | --- |
| `primary` | `#0000F2` | Bandeau de session, boutons principaux, liens actifs, anneaux du radar |
| `primary-container` | `#0000B8` | Survol des boutons `primary` |
| `on-primary` | `#FFFFFF` | Texte et icônes sur `primary` (9,2:1) |
| `on-surface` | `#000091` | Titres et texte courant (13,3:1 sur `surface`) |
| `on-surface-variant` | `#36368A` | Libellés, sources, compteurs, placeholders (9,1:1) |
| `surface` | `#F2F2F2` | Fond de page |
| `surface-lowest` | `#FFFFFF` | Panneaux, tableaux, champs |
| `surface-low` | `#EAEAEF` | En-têtes de tableau, survols |
| `surface-container` | `#E2E2EB` | Fond d'un état vide |
| `surface-high` | `#D5D5E4` | Séparateurs appuyés |
| `outline-variant` | `#B8B8EB` | Bordures de panneaux, champs, boutons `secondary` |
| `error` | `#BA1A1A` | Survol du bouton `danger` |
| `error-container` | `#FFDAD6` | Fond du bouton `danger` et des bandeaux d'erreur |
| `on-error-container` | `#93000A` | Texte sur `error-container` (7,2:1) |
| `status-active` / `on-status-active` | `#DCFCE7` / `#14532D` | Badge « Active » (8,3:1) |
| `status-ceased` / `on-status-ceased` | `#FEE2E2` / `#7F1D1D` | Badge « Cessée » (8,2:1) |
| `status-neutral` / `on-status-neutral` | `#E2E2EB` / `#000091` | Badge neutre : compteur, filtre actif |
| `radar-target` | `#FF3B30` | La cible rouge du fond radar, jamais pour du texte |

Un seul thème, clair : l'application n'a pas de mode sombre.

## Typographie

<img src="images/design/typographie.png" alt="Les neuf styles de texte avec un exemple chacun">

Les trois familles viennent de Google Fonts, chargées par `next/font` dans `app/layout.tsx`. Les nombres prennent des chiffres tabulaires (`tabular-nums`) pour s'aligner en colonne.

## Espacements et rayons

<img src="images/design/espacements.png" alt="Échelle d'espacement de 2 à 32 px et les trois rayons">

- Échelle de 4 px, les noms reprennent les numéros de Tailwind (`space-6` = `p-6`). Panneaux et page : 24 px. Champs d'un formulaire : 16 px. Icône et texte : 8 px.
- Le cadre principal mesure au plus 64rem (1 024 px), centré.
- Rayons : `radius-sm` (2 px) pour les boutons et champs, `radius-md` (3 px) pour les panneaux, `radius-full` pour les badges.

## Composants

### Button

<img src="images/design/button.png" alt="Boutons primary, secondary et danger, en taille md et sm">

- `primary` pour l'action principale d'une zone (Rechercher, Suivre l'entreprise, Ajouter la note), `secondary` pour les actions de ligne et les états acquis (Suivre, Suivie), `danger` pour une suppression.
- Deux tailles : `md` (14 px) dans les formulaires et fiches, `sm` (12 px) dans les tableaux. Icône de 16 px avant le texte.
- Jamais de retour à la ligne. Pendant l'envoi : désactivé, libellé au participe (« Suivi… », « Retrait… »).
- « Suivie » devient « Ne plus suivre » au survol et au focus, parce que cliquer retire le suivi.

### Badge

<img src="images/design/badge.png" alt="Badges Active, Cessée et neutres">

- L'état administratif Sirene en un mot : `A` → « Active », `C` → « Cessée ». Toujours un mot, jamais la couleur seule.
- La variante neutre, sans pastille, sert aux compteurs et aux filtres actifs.

### Field

<img src="images/design/field.png" alt="Champ de recherche avec loupe, et trois filtres">

- Fond blanc, bordure de 1 px, rayon de 2 px. Au focus : bordure et anneau de 1 px en `primary`, sans halo flou.
- Libellé au-dessus en `label-sm`. Placeholder avec un exemple concret (« Tous (ex. 75, 2A) »).
- Chaque champ a un `name` qui devient un paramètre de l'URL (`q`, `section`, `departement`, `etat`).

### Panel

<img src="images/design/panel.png" alt="Deux panneaux : aucun résultat, entreprise introuvable">

- La surface blanche posée sur le papier : fiches, tableaux, états vides, erreurs. Pas d'ombre.
- Un état vide dit ce qui manque et quoi faire, avec au plus une action `secondary`.

### Header

<img src="images/design/header.png" alt="Bandeau de session bleu avec Alice et Bob, puis la navigation avec le logo">

- Le bandeau de session en `primary` : la session active est pleine et porte `aria-pressed="true"`.
- La navigation sur trois colonnes, en Oswald capitales : la page active est soulignée et porte `aria-current="page"`.

## Logo

<img src="images/design/radar-mark.svg" width="72" alt="Logo de Radar : un cercle, un secteur de balayage et un écho carré">

Un cercle, un secteur de balayage plein et un écho carré : le contact repéré. Toujours en `primary` sur papier ou sur blanc, en blanc sur `primary`. 32 px dans l'en-tête, 20 px au minimum. L'icône de l'application reprend la marque en blanc sur un carré bleu (`app/icon.svg`, `app/apple-icon.png`).

## Le fond radar

En CSS pur, ancré au coin inférieur droit :

- 6 anneaux tous les 10vmax, un sur deux en pointillé ; 7 rayons.
- Un faisceau en dégradé conique qui balaie de -95° à 5° en 9 s, aller-retour.
- 7 contacts qui émettent une onde toutes les 3,2 s, et 5 cibles rouges qui se verrouillent l'une après l'autre sur un cycle de 16 s.
- Avec « mouvement réduit », tout s'arrête : le faisceau reste à -45° et la première cible reste affichée.

## Accessibilité

- Tous les textes dépassent 4,5:1 : de 7,2:1 (erreur) à 13,3:1 (texte principal).
- **À surveiller** : `outline-variant` ne donne que 1,9:1 sur blanc, sous les 3:1 recommandés pour la bordure d'un champ. Le libellé et le placeholder portent le repère ; si un audit le demande, la bordure passe en `on-surface-variant`.
- Icônes décoratives en `aria-hidden`, boutons d'icône seule avec un `aria-label`, jamais d'emoji.
