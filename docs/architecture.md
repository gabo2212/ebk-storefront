# AMAGOON — Architecture backend (`src/`)

Diagrammes **version présentation** : gros libellés en français, peu de boîtes, une idée par dessin. Le code réel reste dans `src/domain`, `src/application`, `src/adapters`, `src/composition`.

| Fichier | À dire à l’oral (1–2 phrases) |
|---------|-------------------------------|
| [cinq-boites.mmd](./diagrams/cinq-boites.mmd) | « De haut en bas : d’abord les règles, puis les actions, les contrats, les outils techniques, et enfin qui branche quoi. » |
| [hexagonal-overview.mmd](./diagrams/hexagonal-overview.mmd) | « Le site parle au moteur ; le moteur respecte les règles et utilise le stockage et le paiement comme des services branchés. » |
| [pay-order-sequence.mmd](./diagrams/pay-order-sequence.mmd) | « On lit la commande, on vérifie, on débite, on marque payé, on sauve. Si la sauvegarde plante, on annule le débit. » |
| [request-flow.mmd](./diagrams/request-flow.mmd) | « La vitrine se branche une fois au démarrage, puis utilise le même moteur que les tests — mémoire et faux paiement en démo. » |
| [adapter-swap.mmd](./diagrams/adapter-swap.mmd) | « On garde le même cerveau métier ; on branche soit la mémoire soit Postgres, soit le faux paiement soit Stripe. » |

Exports SVG : [`public/docs/`](../public/docs/) — affichés sur `/presentation`.

## Légende (correspondance code)

- **Domaine** — `src/domain/` : `Order`, statuts, `assertPayable`, `markPaid` ; pas de HTTP ni SDK.
- **Cas d’usage** — `src/application/` : `createOrder`, `getOrder`, `listOrders`, `payOrder`, `cancelOrder`.
- **Ports** — `src/application/ports.ts` : `OrderRepository`, `PaymentGateway`, `OrderIds` + `Result<T>`.
- **Adaptateurs** — `src/adapters/` : mémoire, Postgres, faux paiement, Stripe, `orderHttp`.
- **Composition** — `src/composition/bootstrap.ts` : câble les implémentations ; `bootstrapFromEnv` lit `ORDER_REPOSITORY` / `PAYMENT_GATEWAY`.