# Button

Le bouton de Radar : presque carré (`radius-sm`, 2 px), sans ombre, en Mona Sans.

| Variante | Quand | Tokens |
| --- | --- | --- |
| `primary` | L'action principale d'un écran : Rechercher, Suivre l'entreprise, Ajouter la note. Une seule par zone. | fond `primary`, texte `on-primary`, survol `primary-container` |
| `secondary` | Les actions de ligne et les états acquis : Suivre et Suivie dans un tableau, Effacer les filtres. | fond `surface-lowest`, bordure `outline-variant`, texte `on-surface`, survol `surface-low` |
| `danger` | Une suppression : Supprimer une note. | fond `error-container`, texte `on-error-container`, survol `error` + `on-primary` |

- **Tailles** : `md` (14 px, `label`, padding `space-2` × `space-4`) dans les formulaires et les fiches ; `sm` (12 px, `label-sm`, padding `space-1` × `space-3`) dans les lignes de tableau.
- **Icône** : 16 px, trait 1,75, avant le texte, écart `space-2`. Une icône seule demande un `aria-label`.
- **Jamais de retour à la ligne** (`white-space: nowrap`) : dans un tableau étroit, c'est la colonne qui s'élargit.
- **Pendant l'envoi** : désactivé, opacité 0,5, libellé au participe (« Suivi… », « Retrait… »).
- **Suivie** : au survol ou au focus, le libellé devient « Ne plus suivre », parce que cliquer retire le suivi.
- **Focus** : contour 2 px `primary`, décalé de 2 px.

Dans le code : `components/ui/Button.tsx` (`buttonClasses()` donne aussi ces classes à un lien) et `SubmitButton.tsx` pour les formulaires de Server Action.
