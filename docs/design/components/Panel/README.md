# Panel

La surface blanche posée sur le papier : fiches, tableaux, états vides, erreurs, formulaire de note.

- Fond `surface-lowest`, bordure `hairline` en `outline-variant`, rayon `radius-md` (3 px), padding `space-6` (`space-8` pour un état vide ou d'erreur).
- **Pas d'ombre** : la séparation vient de la bordure et du contraste blanc sur papier.
- Contenu aligné à gauche, empilé avec un écart `space-4` : un titre (`title`, ou `headline` en Oswald pour une erreur), une phrase en `on-surface-variant`, puis au plus une action `secondary`.
- Le cadre principal de chaque page est un panneau à part : bordure 1 px en `primary`, largeur `container-max`, fond papier à 85 % d'opacité avec flou d'arrière-plan pour que le radar reste discret derrière.
- Un état vide dit ce qui manque et quoi faire (« Bob ne suit encore aucune entreprise. Lancez une recherche pour en ajouter. »), jamais seulement « Aucune donnée ».
