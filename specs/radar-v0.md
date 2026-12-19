# Spec v0 : Radar, suivi d’entreprises françaises

18 décembre 2026 · Anas Tazzit

## Objectif

Radar permet à un analyste de chercher une entreprise française, de la suivre et d’y attacher des notes privées. La v0 est gelée le 18 décembre 2026 et se présente en 3 minutes.

- **Utilisateur** : un analyste qui surveille des entreprises pour un fonds ou un incubateur.
- **Stack** : TypeScript, Next.js 16 (App Router), React 19, Prisma 7, PostgreSQL dans Docker Compose, Vitest.
- **Méthode** : cette spec d’abord, puis les tests, puis le code, chaque étape dans son propre commit.
- **Données** : uniquement des sources publiques françaises, sans clé ni compte.
- **Règle de fin** : au gel, ce qui n’est pas vert passe en P2 ; on ne code plus.

## Sources de données

La v0 branche une seule source, l’API Recherche d’entreprises, et garde des réponses enregistrées pour les tests et la démo hors ligne. Aucune de ces API ne pousse d’événements : on les interroge.

| Source | Ce qu’on en tire | Accès | Priorité |
| --- | --- | --- | --- |
| [API Recherche d’entreprises](https://www.data.gouv.fr/dataservices/api-recherche-dentreprises) (DINUM) | Identité, code NAF, siège, état, tranche d’effectif | REST, sans clé, 7 requêtes/s par IP | P0 |
| `fixtures/search-*.json` | Une vingtaine de réponses réelles de l’API, enregistrées | Fichiers du dépôt | P0 |
| [API BODACC](https://www.data.gouv.fr/dataservices/api-bulletin-officiel-des-annonces-civiles-et-commerciales-bodacc) (DILA) | Annonces légales datées : immatriculations, dépôts de comptes, procédures collectives, radiations | REST OpenDataSoft, gratuite | P2 |

**L’appel P0** ([spec OpenAPI](https://recherche-entreprises.api.gouv.fr/openapi.json))

`GET https://recherche-entreprises.api.gouv.fr/search?q=<texte>&page=<n>&per_page=25&minimal=true&include=siege`

- `per_page` vaut 10 par défaut et 25 au maximum.
- `minimal=true&include=siege` retire dirigeants, finances et compléments : la réponse ne contient que ce qu’on affiche.
- Un `q` de 9 chiffres est lu comme un SIREN. La fiche entreprise récupère ainsi une seule entreprise.
- Filtres utiles : `section_activite_principale` (lettres A à U), `departement`, `etat_administratif` (`A` active, `C` cessée).
- Champs gardés : `siren`, `nom_complet`, `date_creation`, `etat_administratif`, `section_activite_principale`, `activite_principale`, `tranche_effectif_salarie`, `siege.code_postal`, `siege.libelle_commune`.
- Erreurs : 400 avec un champ `erreur` ; 429 au-delà de 7 requêtes par seconde, avec un en-tête `Retry-After`.

**Le mode hors ligne** : avec `DATA_SOURCE=fixtures`, `lib/sirene.ts` lit les fichiers enregistrés au lieu d’appeler l’API. Les tests tournent toujours dans ce mode.

## Écrans et parcours

Le P0 tient en deux écrans, recherche et fiche, plus le choix de la session dans l’en-tête. Tout le reste attend que ce P0 soit vert.

| Écran | Route | Ce qu’on y fait | Priorité |
| --- | --- | --- | --- |
| Session de démo | en-tête de chaque page | Choisir Alice ou Bob, deux utilisateurs de démo sans mot de passe | P0 |
| Recherche | `/search?q=&page=` | Chercher par nom, voir 25 résultats par page, suivre une entreprise | P0 |
| Fiche | `/companies/[siren]` | Identité, badge d’état, notes de l’utilisateur, ajout et suppression d’une note | P0 |
| Mes entreprises | `/` | Entreprises suivies, filtre par secteur et recherche par nom, gardés dans l’URL | P1 |
| Chargement et erreurs | `<Suspense>` et squelettes, `error.tsx`, `not-found.tsx` | Squelette pendant le chargement, message si l’API répond 429 ou 5xx, 404 si le SIREN est inconnu | P1 |
| Actualité légale | onglet de la fiche | Dernières annonces BODACC de l’entreprise | P2 |

**Maquettes** : générées dans Stitch (recherche, résultats, fiche, états vide et erreur), puis reprises en composants. Elles fixent :

- `Badge` avec `variant` : `active`, `ceased` ou `neutral`.
- `Button` avec `variant` : `primary`, `secondary` ou `danger`, et tous les attributs d’un `<button>`.
- `CompanyCard`, dont les props viennent du type Prisma `Company` avec `Pick` (`CompanyView`).

**Parcours de démo (3 minutes)**

1. Alice se connecte et lance une recherche préparée.
2. Elle suit une entreprise, ouvre sa fiche et ajoute une note.
3. Bob se connecte : l’entreprise n’est pas dans sa liste et la note d’Alice est invisible.

## Modèle de données

Cinq modèles : `Company` est un cache local de l’API, écrit seulement quand quelqu’un suit l’entreprise ou y ajoute une note.

```prisma
generator client {
  provider = "prisma-client"
  output   = "../app/generated/prisma"
}

datasource db {
  provider = "postgresql" // l'URL est dans prisma.config.ts (Prisma 7)
}

model User {
  id       String    @id @default(cuid())
  name     String    @unique
  sessions Session[]
  follows  Follow[]
  notes    Note[]
}

model Session {
  id        String   @id // jeton aléatoire, la valeur du cookie
  userId    String
  expiresAt DateTime
  user      User     @relation(fields: [userId], references: [id], onDelete: Cascade)
}

enum CompanyState {
  ACTIVE
  CEASED
}

model Company {
  siren          String       @id @db.Char(9)
  name           String
  state          CompanyState
  section        String?      @db.Char(1) // section NAF, A à U
  nafCode        String?
  createdOn      DateTime?    @db.Date
  headcountRange String?
  postalCode     String?
  city           String?
  fetchedAt      DateTime     @updatedAt
  follows        Follow[]
  notes          Note[]
}

model Follow {
  userId    String
  siren     String
  createdAt DateTime @default(now())
  user      User     @relation(fields: [userId], references: [id], onDelete: Cascade)
  company   Company  @relation(fields: [siren], references: [siren], onDelete: Cascade)

  @@id([userId, siren])
}

model Note {
  id        String   @id @default(cuid())
  content   String   @db.VarChar(2000)
  siren     String
  authorId  String
  createdAt DateTime @default(now())
  company   Company  @relation(fields: [siren], references: [siren], onDelete: Cascade)
  author    User     @relation(fields: [authorId], references: [id], onDelete: Cascade)

  @@index([siren, authorId, createdAt])
}
```

- **`Follow`** a une clé composée `(userId, siren)` : suivre deux fois la même entreprise ne crée pas de doublon.
- **L’index de `Note`** sert la requête de la fiche telle quelle : les notes d’un utilisateur sur une entreprise, les plus récentes d’abord.
- **Pas d’autre index** : la clé primaire de `Follow` commence par `userId`, elle couvre déjà la liste « Mes entreprises ».
- **Le seed** crée Alice, Bob et trois entreprises suivies par Alice, prises dans les fixtures.

## Routes et règles d’accès

L’identité vient toujours de la session, jamais du body ni de l’URL. Les notes passent par des route handlers pour avoir de vrais codes HTTP ; le reste passe par des Server Actions.

| Point d’entrée | Rôle | Réponses |
| --- | --- | --- |
| `POST /api/notes`, body `{ siren, content }` | Ajouter une note à une entreprise | 201 + la note · 400 si `content` est vide ou dépasse 2 000 caractères, ou si `siren` n’a pas 9 chiffres · 401 sans session · 404 si l’API ne connaît pas le SIREN |
| `DELETE /api/notes/[id]` | Supprimer une de ses notes | 204 · 401 sans session · 403 si la note appartient à un autre · 404 si elle n’existe pas |
| Server Action `login(formData)` | Ouvrir une session de démo | Vérifie que le nom est Alice ou Bob, crée la `Session`, pose le cookie, puis `refresh()` |
| Server Action `follow(siren)` | Suivre une entreprise | `upsert` de `Company` puis de `Follow`, puis `refresh()` |
| Server Action `unfollow(siren)` | Ne plus suivre une entreprise | `deleteMany` du `Follow` de l’utilisateur de la session, puis `refresh()` |
| `GET /api/session` | Qui suis-je | 200 `{ id, name }` ; 401 sans session |
| `GET /api/notes?siren=` | Mes notes sur une entreprise | 200, les seules notes de l’utilisateur de la session, les plus récentes d’abord ; 400 si le SIREN est invalide ; 401 |
| `GET /api/follows` | Mes entreprises suivies | 200, les entreprises suivies par l’utilisateur de la session ; 401 |
| `GET /api/companies?q=` | Relais de la recherche | mêmes filtres que la page (`section`, `departement`, `etat`, `page`) ; 200 ; 400 sans `q` ; 429 avec `Retry-After` quand l’API sature |
| `GET /api/companies/[siren]` | Une entreprise | 200 ; 400 si le SIREN est invalide ; 404 si l’API ne la connaît pas |
| `GET /api/openapi` | Le contrat de l’API | 200, un document OpenAPI 3.1 ; le body de `POST /api/notes` y est décrit par le même schéma zod que la validation |
| Page `/api-docs` | Tester l’API | Chaque route avec ses paramètres, ses réponses et un bouton qui envoie la vraie requête, avec le cookie de la session |

**Règles**

1. Le body est validé avec un schéma zod qui ne contient que `siren` et `content`. Un `authorId` envoyé par le client est ignoré.
2. Le cookie `session` est `HttpOnly`, `SameSite=Lax`, `Secure` en production, et expire après 7 jours. Sa valeur est un jeton de 32 octets aléatoires.
3. La suppression filtre déjà sur le propriétaire : `deleteMany({ where: { id, authorId: user.id } })`. Si rien n’est supprimé, un `findUnique` décide entre 404 et 403.
4. Les route handlers lisent le cookie sur `req.cookies` (`NextRequest`), pas avec `cookies()` : les tests peuvent les appeler directement.
7. L’écriture du cache `Company` et de la note se fait dans une même transaction.
5. `lib/sirene.ts` commence par `import 'server-only'` : le navigateur n’appelle jamais l’API publique.
6. Chaque appel à l’API a un délai maximal de 5 s (`AbortSignal.timeout(5000)`) et un cache d’une heure (`next: { revalidate: 3600 }`) pour rester sous 7 requêtes par seconde.

## Critères d’acceptation et tests

Quinze critères, chacun couvert par un test Vitest écrit avant le code. Les tests tournent sur une base PostgreSQL de test et en mode `fixtures`, sans réseau.

| ID | Critère | Fichier de test | Priorité |
| --- | --- | --- | --- |
| CA1 | Alice connectée envoie une note de 1 à 2 000 caractères sur un SIREN connu : 201, et la note est en base avec `authorId` = Alice | `notes.post.test.ts` | P0 |
| CA2 | Une note vide ou de plus de 2 000 caractères : 400, rien en base | `notes.post.test.ts` | P0 |
| CA3 | Sans cookie de session, `POST` et `DELETE` répondent 401 | `notes.post.test.ts`, `notes.delete.test.ts` | P0 |
| CA4 | Alice envoie un body avec l’`authorId` de Bob : la note est créée au nom d’Alice | `notes.post.test.ts` | P0 |
| CA5 | Bob supprime la note d’Alice : 403, et la note est toujours en base | `notes.delete.test.ts` | P0 |
| CA6 | Alice supprime sa note : 204 ; une deuxième fois : 404 | `notes.delete.test.ts` | P0 |
| CA7 | Suivre deux fois la même entreprise laisse une seule ligne `Follow` | `follows.test.ts` | P0 |
| CA8 | `searchCompanies()` sur une fixture renvoie au plus 25 résultats, avec `etat_administratif: "A"` traduit en `ACTIVE` | `sirene.test.ts` | P0 |
| CA9 | L’API répond 429 : `searchCompanies()` lève une `RateLimitError` qui porte le délai de `Retry-After`, et la page affiche un message | `sirene.test.ts` | P1 |
| CA10 | Alice ne suit plus une entreprise : son `Follow` disparaît, l’entreprise et le suivi de Bob restent ; retirer un suivi absent ne lève pas d’erreur | `follows.test.ts` | P1 |
| CA11 | Les lectures personnelles exigent une session : `GET /api/session`, `GET /api/notes`, `GET /api/follows` répondent 401 sans cookie, et ne renvoient que les données de l’utilisateur de la session | `api-read.test.ts` | P1 |
| CA12 | `GET /api/notes?siren=` d’Alice ne contient jamais une note de Bob, même sur la même entreprise | `api-read.test.ts` | P1 |
| CA13 | `GET /api/companies` répond 400 sans `q`, et 429 avec l’en-tête `Retry-After` quand l’API publique sature ; `GET /api/companies/[siren]` répond 400, 404 ou 200 | `api-read.test.ts` | P1 |
| CA14 | Chaque route de `app/api/` et chacune de ses méthodes figurent dans `GET /api/openapi` | `openapi.test.ts` | P1 |
| CA15 | Une réponse 200 de l’API publique est gardée une heure côté serveur, pour tous les visiteurs (`use cache` + `cacheLife("hours")`) ; une erreur (429, 5xx) n’est jamais gardée | `sirene.test.ts` | P1 |

**Ordre d’écriture** : CA3, CA1, CA4, CA2, puis CA5, CA6, puis CA7, CA8, CA9, puis CA10, puis CA11 à CA14, puis CA15. Chaque test doit échouer avant le code qui le fait passer, et ce passage du rouge au vert se voit dans deux commits distincts.

**Mise en place des tests**

- Un service `db-test` dans Docker Compose, sur le port 5433, avec son `DATABASE_URL` dans `.env.test`.
- Un `globalSetup` Vitest qui lance `prisma migrate deploy` sur la base de test.
- Avant chaque test, les tables sont vidées (`TRUNCATE`), puis le test crée les utilisateurs et sessions dont il a besoin.
- Pour les notes, `lib/sirene.ts` est remplacé par un double (`vi.mock`) : ces tests vérifient les règles des notes, pas l’API.
- Les route handlers sont appelés directement avec `new NextRequest(url, { method, headers: { cookie }, body })`.

## Structure du code

Tout est rendu côté serveur, sauf quelques composants marqués `'use client'` : le formulaire de note, le bouton de suppression, la copie du SIREN, les liens de navigation et `error.tsx`.

```
radar/
├── app/
│   ├── layout.tsx                 en-tête (session de démo, navigation) et fond radar
│   ├── page.tsx                   serveur, entreprises suivies (P1)
│   ├── search/page.tsx            serveur, appelle lib/sirene.ts, résultats sous <Suspense>
│   ├── companies/[siren]/
│   │   ├── page.tsx               serveur, Company + notes en une requête (include)
│   │   └── not-found.tsx
│   ├── error.tsx                  client
│   ├── actions.ts                 'use server' : login, follow
│   └── api/
│       ├── notes/route.ts         POST
│       ├── notes/[id]/route.ts    DELETE
│       └── health/route.ts        sonde pour le déploiement
├── components/
│   ├── ui/                        Badge, Button, SubmitButton
│   ├── search/                    formulaire, tableau, pagination, états
│   ├── notes/                     NoteForm, DeleteNoteButton (client), NotesSection
│   └── CompanyCard.tsx, AppHeader.tsx, RadarBackground.tsx…
├── lib/
│   ├── prisma.ts                  un seul PrismaClient
│   ├── session.ts                 créer et lire une session
│   ├── sirene.ts                  server-only, API ou fixtures
│   └── follows.ts
├── prisma/schema.prisma, prisma/migrations/, prisma/seed.ts
├── prisma.config.ts
├── fixtures/search-*.json
├── tests/
├── specs/radar-v0.md              cette spec
└── docker-compose.yml             postgres:17 (db et db-test)
```

**Commits** : chaque critère passe par deux commits, le test rouge puis le code qui le fait passer. `git log --oneline` montre cet ordre.

## Hors périmètre et questions ouvertes

La v0 ne fait ni temps réel, ni vraie authentification, ni enrichissement par des fournisseurs tiers.

- **Temps réel** : ni l’API Recherche d’entreprises ni le BODACC ne poussent d’événements, on les interroge. Un flux en direct ne servirait qu’entre notre serveur et le navigateur, par exemple pour voir arriver les notes d’un collègue. Ce serait du Server-Sent Events depuis un route handler ; un WebSocket demanderait un serveur à part, car les route handlers de Next.js ne gèrent pas l’upgrade.
- **Fournisseurs tiers (Monid et autres)** : chacun demande un compte et une clé, et la passerelle verrait la liste des entreprises suivies.
- **Authentification réelle** : mots de passe, OAuth, rôles, notes partagées.
- **Le reste** : déconnexion, tests de bout en bout avec Playwright, enrichissement par IA.

**Questions ouvertes**

- [ ] Supprimer la note d’un autre : 403 ou 404 ? La v0 répond 403, plus lisible ; un 404 ne révélerait pas que la note existe.
- [ ] Combien de temps garder une `Company` sans la rafraîchir ? La v0 la réécrit à chaque suivi ou nouvelle note.
