# Les pages de Radar

Les écrans de l'application, rangés par parcours. Ce sont des captures du build de production, avec de vraies données de l'API Recherche d'entreprises ; le fond radar y est figé (mode « mouvement réduit »). Clique sur une image pour l'ouvrir en grand.

Les flux de données derrière chaque écran sont dans [ARCHITECTURE.md](ARCHITECTURE.md), et les couleurs, polices et composants dans [DESIGN.md](DESIGN.md).

## Mes entreprises

> **Route `/`** · Server Component. Il lit la session, puis les suivis de l'utilisateur avec leur entreprise, en une requête (`Follow` + `Company`).

<table>
  <tr>
    <td width="50%" valign="top">
      <a href="images/pages/mes-entreprises.png"><img src="images/pages/mes-entreprises.png" alt="Mes entreprises, session d'Alice : trois entreprises suivies"></a>
      <br><sub><b>Alice</b> · trois entreprises suivies, boutons « Suivie »</sub>
    </td>
    <td width="50%" valign="top">
      <a href="images/pages/mes-entreprises-bob.png"><img src="images/pages/mes-entreprises-bob.png" alt="Mes entreprises, session de Bob : liste vide"></a>
      <br><sub><b>Bob</b> · rien de suivi : l'état vide dit quoi faire</sub>
    </td>
  </tr>
</table>

## Recherche

> **Route `/search?q=&section=&departement=&etat=&page=`** · les filtres vivent dans l'URL. Le serveur interroge l'API (25 résultats par page, une heure de cache) ; les résultats arrivent sous `<Suspense>`, derrière un squelette.

<a href="images/pages/resultats.png"><img src="images/pages/resultats.png" alt="Résultats de la recherche « reda » : tableau avec badges, SIREN, NAF, siège, effectif et boutons de suivi"></a>
<sub><b>Résultats</b> · « reda » : badges d'état, SIREN et NAF en chasse fixe, boutons « Suivre » et « Suivie »</sub>

<table>
  <tr>
    <td width="50%" valign="top">
      <a href="images/pages/recherche.png"><img src="images/pages/recherche.png" alt="Recherche, état initial avec des exemples"></a>
      <br><sub><b>État initial</b> · des exemples réels pour démarrer</sub>
    </td>
    <td width="50%" valign="top">
      <a href="images/pages/aucun-resultat.png"><img src="images/pages/aucun-resultat.png" alt="Recherche sans résultat"></a>
      <br><sub><b>Aucun résultat</b> · les filtres n'ont rien donné</sub>
    </td>
  </tr>
</table>

## Fiche entreprise

> **Route `/companies/[siren]`** · l'identité vient de l'API, les notes et le suivi de la base. Ajouter une note : `POST /api/notes`. La supprimer : `DELETE /api/notes/[id]`. Suivre ou ne plus suivre : Server Actions `follow` et `unfollow`.

<table>
  <tr>
    <td width="50%" valign="top">
      <a href="images/pages/fiche.png"><img src="images/pages/fiche.png" alt="Fiche de REDA vue par Alice : entreprise suivie, une note privée"></a>
      <br><sub><b>Alice</b> · entreprise suivie, une note privée</sub>
    </td>
    <td width="50%" valign="top">
      <a href="images/pages/fiche-bob.png"><img src="images/pages/fiche-bob.png" alt="La même fiche vue par Bob : aucune note visible"></a>
      <br><sub><b>Bob</b> · la même entreprise : la note d'Alice n'apparaît pas</sub>
    </td>
  </tr>
  <tr>
    <td width="50%" valign="top">
      <a href="images/pages/introuvable.png"><img src="images/pages/introuvable.png" alt="SIREN introuvable"></a>
      <br><sub><b>Introuvable</b> · un SIREN qui n'existe pas : page 404</sub>
    </td>
    <td width="50%"></td>
  </tr>
</table>
