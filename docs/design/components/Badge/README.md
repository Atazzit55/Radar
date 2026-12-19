# Badge

Une pastille ronde (`radius-full`) qui donne un état en un mot, toujours avec du texte, jamais par la couleur seule.

| Variante | Sens | Tokens |
| --- | --- | --- |
| `active` | État administratif A dans Sirene : l'entreprise n'a déclaré ni fermeture ni radiation. | `status-active`, `on-status-active` |
| `ceased` | État C : activité arrêtée (dissolution, liquidation, radiation). | `status-ceased`, `on-status-ceased` |
| `neutral` | Un compteur (nombre de notes) ou un filtre actif. Pas de pastille. | `status-neutral`, `on-status-neutral` |

- Texte `label-sm` (12 px), chiffres tabulaires, padding `space-0-5` × `space-2`, pastille de 6 px avant le texte.
- Placé juste après le nom de l'entreprise, sur la même ligne quand la place le permet.

Dans le code : `components/ui/Badge.tsx`, et `StateBadge` qui traduit l'enum Prisma `CompanyState` (`ACTIVE`, `CEASED`).
