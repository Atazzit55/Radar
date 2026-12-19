# Architecture de Radar

Comment les données circulent, de l'API publique et de PostgreSQL jusqu'à l'écran. Les schémas sont en Mermaid : GitHub les affiche directement.

Les écrans sont dans [PAGES.md](PAGES.md), le design system dans [DESIGN.md](DESIGN.md).

## Vue d'ensemble

```mermaid
flowchart LR
  subgraph Navigateur
    UI["Pages HTML<br/>+ composants client<br/>(NoteForm, boutons)"]
  end
  subgraph Next["Next.js 16 · conteneur Coolify"]
    RSC["Server Components<br/>/ · /search · /companies/[siren]"]
    SA["Server Actions<br/>login · follow · unfollow"]
    RH["Route handlers<br/>POST /api/notes<br/>DELETE /api/notes/[id]"]
    LIB["lib/<br/>session · sirene · follows"]
    P["Prisma 7<br/>adapter pg"]
  end
  DB[("PostgreSQL 17<br/>User · Session<br/>Company · Follow · Note")]
  API["API Recherche d'entreprises<br/>(DINUM, sans clé, 7 req/s)"]

  UI -- "GET page, navigation RSC" --> RSC
  UI -- "formulaire" --> SA
  UI -- "fetch JSON" --> RH
  RSC --> LIB
  SA --> LIB
  RH --> LIB
  LIB --> P --> DB
  LIB -- "fetch, gardé 1 h (use cache)<br/>uniquement côté serveur" --> API
```

Le navigateur ne parle jamais ni à la base ni à l'API de l'État : tout passe par le serveur Next. `lib/sirene.ts` commence par `import "server-only"`, ce qui fait échouer le build si un composant client l'importe.

## Modèle de données

```mermaid
erDiagram
  User ||--o{ Session : "ouvre"
  User ||--o{ Follow : "suit"
  Company ||--o{ Follow : "est suivie par"
  User ||--o{ Note : "écrit"
  Company ||--o{ Note : "porte"

  User {
    string id PK "cuid"
    string name UK "Alice ou Bob"
  }
  Session {
    string id PK "jeton aléatoire de 32 octets = valeur du cookie"
    string userId FK
    datetime expiresAt "7 jours"
  }
  Company {
    char_9 siren PK "copie locale de l'API"
    string name
    enum state "ACTIVE ou CEASED"
    char_1 section "secteur NAF"
    string nafCode
    date createdOn
    string headcountRange
    string postalCode
    string city
    datetime fetchedAt "updatedAt"
  }
  Follow {
    string userId PK, FK
    string siren PK, FK
    datetime createdAt
  }
  Note {
    string id PK "cuid"
    varchar_2000 content
    string siren FK
    string authorId FK
    datetime createdAt
  }
```

- `Company` est un **cache** de l'API : une ligne n'est écrite que quand quelqu'un suit ou annote l'entreprise.
- `Follow` a une **clé composée** `(userId, siren)` : suivre deux fois ne crée pas de doublon (critère CA7).
- `Note` a un **index** `(siren, authorId, createdAt)` : il sert exactement la requête de la fiche (les notes d'un auteur pour une entreprise, les plus récentes d'abord).
- Toutes les relations sont en `onDelete: Cascade`.

## Lire : de la base à la fiche entreprise

```mermaid
sequenceDiagram
  autonumber
  participant B as Navigateur
  participant P as Page /companies/[siren]
  participant S as lib/session
  participant A as lib/sirene
  participant API as API Recherche
  participant DB as PostgreSQL

  B->>P: GET /companies/429123540 (cookie session)
  Note over P: SIREN invalide : notFound()
  par en parallèle (Promise.all)
    P->>A: getCompany(siren)
    A->>API: GET /search?q=429123540
    API-->>A: résultat brut
    A-->>P: CompanyView (toCompanyView)
  and
    P->>S: getCurrentUser()
    S->>S: cookies() puis io()
    S->>DB: Session par jeton, avec son User
    DB-->>S: Alice (ou null si absent ou expiré)
    S-->>P: utilisateur
  end
  P->>DB: Company + ses notes (authorId = Alice) + son suivi, en une requête (include)
  DB-->>P: copie locale, notes, suivi
  P-->>B: HTML en streaming : squelette, puis contenu sous Suspense
```

- **Pas de N+1** : un seul `findUnique` avec `include` ramène l'entreprise, les notes de l'utilisateur et son suivi.
- **`io()`** marque la lecture en base comme une entrée-sortie : Next ne l'exécute jamais pendant un prérendu (sinon, le tirage aléatoire de l'authentification Postgres bloque la route).
- Les deux appels indépendants partent **en même temps** : l'attente totale est celle du plus lent, pas la somme.

## Lire : la recherche

```mermaid
sequenceDiagram
  autonumber
  participant B as Navigateur
  participant P as Page /search
  participant A as lib/sirene
  participant C as Cache du serveur
  participant API as API Recherche
  participant DB as PostgreSQL

  B->>P: GET /search?q=reda&etat=A&page=1
  P-->>B: en-tête, formulaire et squelette tout de suite
  P->>A: searchCompanies(filtres)
  A->>C: fetchApi(requête) marquée "use cache"
  alt déjà demandée il y a moins d'une heure
    C-->>A: réponse gardée, sans appeler l'API
  else pas encore en cache
    C->>API: per_page=25, minimal, include=siege, délai 5 s
    alt 200
      API-->>C: 25 résultats au plus
      Note over C: gardée une heure : cacheLife("hours")
    else 429 Too Many Requests
      API-->>C: Retry-After
      Note over C: jamais gardée : expire 0
    end
    C-->>A: { ok, data } ou { ok: false, status, retryAfter }
  end
  alt ok
    A-->>P: CompanyView[] + total + pages
    P->>DB: Follow où userId = Alice et siren dans les 25 (une requête)
    DB-->>P: SIREN déjà suivis
    P-->>B: tableau, boutons Suivre ou Suivie
  else 429
    A-->>P: RateLimitError(retryAfter)
    P-->>B: bandeau « réessayez dans N s »
  end
```

Les filtres vivent dans l'URL : une recherche se partage par un lien, et le bouton Précédent du navigateur fonctionne.

- **Une heure de cache, pour tout le monde.** Avec Cache Components, un `fetch` n'est mis en cache que dans une fonction marquée `"use cache"`. `fetchApi` l'est, avec `cacheLife("hours")` : si Alice puis Bob cherchent « reda » dans l'heure, l'API n'est appelée qu'une fois. La page et `GET /api/companies` partagent les mêmes entrées.
- **Un échec n'est jamais gardé.** Sur un 429 ou une erreur, `cacheLife({ expire: 0 })` : la requête suivante interroge de nouveau l'API.
- **Pas d'exception à travers le cache.** Une erreur levée dans une fonction `"use cache"` perd sa classe (plus d'`instanceof RateLimitError`). `fetchApi` renvoie donc un résultat `{ ok, ... }`, et c'est `callApi`, hors du cache, qui lève l'erreur.
- **Cache en mémoire** du serveur, par défaut : il est vidé à chaque redéploiement. Pour plusieurs instances, il faudrait `"use cache: remote"` avec un stockage partagé (Redis, par exemple).

## Écrire : ajouter une note

```mermaid
sequenceDiagram
  autonumber
  participant F as NoteForm (client)
  participant R as POST /api/notes
  participant S as lib/session
  participant A as lib/sirene
  participant DB as PostgreSQL

  F->>R: fetch JSON { siren, content } + cookie
  R->>S: getUserFromRequest(req)
  alt pas de session valide
    R-->>F: 401
  end
  R->>R: zod : SIREN à 9 chiffres, texte de 1 à 2 000 caractères, champs inconnus retirés
  alt invalide
    R-->>F: 400
  end
  R->>A: getCompany(siren)
  alt inconnu de l'API
    R-->>F: 404
  end
  R->>DB: transaction : upsert Company, puis create Note (authorId = utilisateur de la session)
  DB-->>R: note
  R-->>F: 201 + note
  F->>F: router.refresh()
  Note over F: le Server Component relit les notes en base
```

L'auteur vient **toujours de la session**, jamais du body : un `authorId` envoyé par le client est retiré par zod (critère CA4).

## Écrire : supprimer une note

```mermaid
flowchart TD
  D["DELETE /api/notes/[id]"] --> U{"Session valide ?"}
  U -- non --> E401["401"]
  U -- oui --> DM["deleteMany where id ET authorId = utilisateur"]
  DM --> C{"Lignes supprimées ?"}
  C -- 1 --> E204["204"]
  C -- 0 --> F["findUnique(id)"]
  F --> X{"La note existe ?"}
  X -- "oui : elle est à un autre" --> E403["403"]
  X -- non --> E404["404"]
```

La condition sur l'auteur est **dans la requête de suppression** : il n'y a pas de fenêtre entre « je vérifie » et « je supprime », et deviner l'id d'une note ne suffit pas (pas de faille IDOR, critère CA5). Deux suppressions simultanées donnent un 204 et un 404.

## Écrire : suivre et ne plus suivre

```mermaid
sequenceDiagram
  autonumber
  participant B as Bouton (formulaire)
  participant SA as Server Action
  participant A as lib/sirene
  participant DB as PostgreSQL

  B->>SA: follow(siren), POST avec l'en-tête Next-Action
  SA->>SA: SIREN valide ? session valide ?
  SA->>A: getCompany(siren)
  SA->>DB: transaction : upsert Company, puis upsert Follow (clé userId + siren)
  SA->>SA: refresh()
  SA-->>B: nouveau rendu : « Suivie »
  B->>SA: unfollow(siren)
  SA->>DB: deleteMany Follow where userId ET siren
  SA->>SA: refresh()
  SA-->>B: nouveau rendu : « Suivre »
```

## La session de démo

```mermaid
sequenceDiagram
  autonumber
  participant B as Navigateur
  participant SA as Server Action login
  participant DB as PostgreSQL

  B->>SA: clic sur Alice (formulaire, name=Alice)
  SA->>SA: isDemoUser : Alice ou Bob uniquement
  SA->>DB: upsert User par name
  SA->>SA: jeton = 32 octets aléatoires (base64url)
  SA->>DB: create Session (id = jeton, expire dans 7 jours)
  SA-->>B: Set-Cookie session : HttpOnly, SameSite=Lax, Secure en production
  SA->>SA: refresh()
  Note over B: le cookie est invisible pour document.cookie
```

## Déploiement

```mermaid
flowchart LR
  G["git push<br/>main"] --> GH["GitHub<br/>Atazzit55/Radar"]
  GH --> C["Coolify · build Railpack<br/>Node 22 · npm ci<br/>prisma generate · next build"]
  C --> S["Démarrage du conteneur<br/>prisma migrate deploy<br/>puis next start"]
  S --> H{"Healthcheck<br/>node scripts/healthcheck.mjs<br/>GET /api/health"}
  H -- "200" --> T["Traefik · HTTPS<br/>sslip.io"]
  S --> DB[("PostgreSQL 17<br/>réseau interne<br/>pas d'accès public")]
  K["Tâche planifiée<br/>04:00 UTC"] -- "npx prisma db seed" --> DB
```

- Les migrations passent **au démarrage** (`npm run start:prod`) : la commande de pré-déploiement de Coolify tourne dans l'ancien conteneur et ne s'exécute pas au premier déploiement.
- `prisma generate` n'a pas besoin de la base : `prisma.config.ts` lit `process.env.DATABASE_URL ?? ""`, donc le build passe sans les variables d'exécution.
- La sonde est un script Node, parce que l'image n'a ni curl ni wget et que le champ de commande de Coolify refuse les opérateurs du shell.

## Tests

```mermaid
flowchart LR
  V["npm test<br/>Vitest"] --> GS["globalSetup<br/>prisma migrate deploy<br/>sur db-test"]
  GS --> DBT[("PostgreSQL de test<br/>port 5433 · tmpfs")]
  V --> BE["beforeEach<br/>TRUNCATE de toutes les tables"]
  BE --> T1["notes.post / notes.delete<br/>route handlers appelés avec un NextRequest<br/>lib/sirene remplacé par vi.mock"]
  BE --> T2["follows<br/>vraie base"]
  V --> T3["sirene<br/>fixtures enregistrées<br/>fetch simulé pour le 429"]
  T1 --> DBT
  T2 --> DBT
```

20 tests, les fichiers l'un après l'autre (`fileParallelism: false`), car ils partagent une seule base de test. Chaque critère d'acceptation de la [spec](../specs/radar-v0.md) a son test, écrit avant le code.
