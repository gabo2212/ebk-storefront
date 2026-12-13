# AMAGOON — Architecture backend (`src/`)

Diagrammes alignés sur le dépôt : couche **domaine**, **application** (cas d’usage + ports), **adaptateurs**, **composition**. La vitrine React appelle le même `bootstrap()` que les tests.

| Fichier | Contenu |
|---------|---------|
| [hexagonal-overview.mmd](./diagrams/hexagonal-overview.mmd) | Vue hexagonale / couches |
| [request-flow.mmd](./diagrams/request-flow.mmd) | Boutique → cas d’usage → ports → adaptateurs |
| [pay-order-sequence.mmd](./diagrams/pay-order-sequence.mmd) | Séquence payer (ex. ORD-1042, 8 990 ¢) |
| [adapter-swap.mmd](./diagrams/adapter-swap.mmd) | `bootstrapFromEnv` sans toucher au domaine |

Exports pour slides et déploiement statique : [`public/docs/`](../public/docs/) (SVG générés depuis les `.mmd`).

## Légende rapide

- **Domaine** — `src/domain/` : `Order`, statuts, `assertPayable`, `markPaid` ; pas de HTTP ni SDK.
- **Application** — `src/application/` : `createOrder`, `getOrder`, `listOrders`, `payOrder`, `cancelOrder` + `ports.ts` + `Result<T>`.
- **Adaptateurs** — `src/adapters/` : dépôts, paiements, `orderHttp`, `SystemOrderIds`.
- **Composition** — `src/composition/bootstrap.ts` : câble les implémentations ; `bootstrapFromEnv` lit `ORDER_REPOSITORY` / `PAYMENT_GATEWAY`.