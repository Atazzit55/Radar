# Field

Champ de saisie, liste déroulante ou zone de texte : fond blanc, bordure fine, angles à 2 px.

- **Repos** : fond `surface-lowest`, bordure `hairline` en `outline-variant`, texte `body` en `on-surface`, padding `space-2` × `space-4`, rayon `radius-sm`.
- **Placeholder** : `on-surface-variant`, qui donne 10,2:1 sur blanc, et toujours un exemple concret (« Tous (ex. 75, 2A) »).
- **Focus** : bordure et anneau de 1 px en `primary`, sans halo flou.
- **Libellé** : au-dessus, en `label-sm` et `on-surface-variant`, écart `space-1`. Le champ de recherche principal a un libellé masqué pour les lecteurs d'écran, et une loupe à `space-3` du bord gauche.
- **Contraste de la bordure** : `outline-variant` ne donne que 1,9:1 sur blanc, sous les 3:1 recommandés pour une bordure de champ. Le libellé, le placeholder et le fond blanc sur papier portent le repère. Si un audit le demande, passez la bordure en `on-surface-variant`.
- **Note privée** : zone de texte de 3 lignes, compteur `mono` « 0 / 2 000 » à droite du libellé, limite de 2 000 caractères (comme la base, `VarChar(2000)`).

Les filtres vivent dans l'URL : chaque champ a un `name` qui devient un paramètre (`q`, `section`, `departement`, `etat`).
