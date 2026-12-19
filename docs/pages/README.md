# Les pages de Radar

Huit écrans en HTML statique, tirés du rendu réel de l'application et de sa feuille de style compilée (`radar-app.css`, la sortie de Tailwind). Ouvre un fichier dans un navigateur : les liens de navigation mènent d'un écran à l'autre, et le fond radar est animé.

| Écran | Fichier | Ce qu'il montre |
| --- | --- | --- |
| Mes entreprises | [`mes-entreprises.html`](mes-entreprises.html) | Les trois entreprises suivies par Alice |
| Mes entreprises, vide | [`mes-entreprises-bob.html`](mes-entreprises-bob.html) | Bob ne suit rien : l'état vide |
| Recherche | [`recherche.html`](recherche.html) | L'état initial, avec des exemples |
| Résultats | [`resultats.html`](resultats.html) | « reda » : tableau, badges, boutons Suivre et Suivie, pagination |
| Aucun résultat | [`aucun-resultat.html`](aucun-resultat.html) | Les filtres n'ont rien donné |
| Fiche | [`fiche.html`](fiche.html) | La fiche vue par Alice : suivie, une note privée |
| Fiche, vue par Bob | [`fiche-bob.html`](fiche-bob.html) | La même entreprise : Bob ne voit pas la note d'Alice |
| Introuvable | [`introuvable.html`](introuvable.html) | Un SIREN qui n'existe pas |

Les données sont de vrais résultats de l'API Recherche d'entreprises, et la note d'Alice est un exemple. Ce sont des instantanés : les boutons ne déclenchent rien, l'application en ligne fait le reste. Les flux derrière chaque écran sont décrits dans [`../ARCHITECTURE.md`](../ARCHITECTURE.md).
