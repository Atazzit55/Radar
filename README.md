# Radar

Chercher une entreprise française, la suivre et y attacher des notes privées.
Données : [API Recherche d'entreprises](https://recherche-entreprises.api.gouv.fr) (DINUM), publique et sans clé.

Démo : https://ydxytwawroxtrcl2zpyb0neq.217.160.53.77.sslip.io · sessions de démo Alice et Bob, sans mot de passe, remises à zéro chaque nuit.

## Lancer en local

```bash
cp .env.example .env
docker compose up -d        # ou : podman compose up -d
npm install
npx prisma migrate dev && npx prisma generate && npx prisma db seed
npm run dev
```

## Tests

```bash
npm test   # Vitest sur une vraie base de test (port 5433), API remplacée par des fixtures
```

## Méthode

La spec ([`specs/radar-v0.md`](specs/radar-v0.md)) fixe dix critères d'acceptation. Chacun a son test, écrit avant le code :
l'historique Git montre la spec, puis le test rouge, puis le code qui le fait passer.

## Sécurité

- L'identité vient toujours de la session (cookie `HttpOnly`, `SameSite=Lax`, jeton de 32 octets aléatoires), jamais du body.
- Le body des notes est validé avec zod : un `authorId` envoyé par le client est ignoré.
- La suppression filtre sur l'auteur dans la requête elle-même (`deleteMany({ where: { id, authorId } })`) : pas de faille IDOR.

## Stack

Next.js 16 (App Router, Cache Components), React 19, TypeScript, Tailwind CSS 4,
Prisma 7 avec PostgreSQL 17, Vitest, Docker Compose. Déployé avec Coolify.

## Documentation

- [Architecture et flux de données](docs/ARCHITECTURE.md) : schémas Mermaid de la base, des lectures, des écritures, du déploiement et des tests.
- [Design system](docs/design/README.md) : couleurs, typographie, espacements, rayons, composants.
- [Pages](docs/pages/README.md) : les huit écrans en HTML statique.

## Documentation

- [Pages](docs/PAGES.md) : les écrans, parcours par parcours.
- [Architecture](docs/ARCHITECTURE.md) : la base et les flux de données, en schémas Mermaid.
- [Design system](docs/DESIGN.md) : couleurs, typographie, espacements, rayons, composants.
