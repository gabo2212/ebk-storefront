# EBKZONE — Architecture backend (`src/`)

Diagrammes **version présentation** : gros libellés en français, peu de boîtes, une idée par dessin. Le code réel reste dans `src/domain`, `src/application`, `src/adapters`, `src/composition`.

| Diagramme | À dire à l’oral |
|-----------|-----------------|
| `cinq-boites.svg` | « Les règles disent oui ou non. Les actions déroulent une demande. Les promesses disent ce qu'il faut. Les outils le font. Le tableau de branchement choisit les outils. » |
| `hexagonal-overview.svg` | « Les outils pointent vers les promesses, jamais l'inverse. On peut donc changer un outil sans toucher aux règles. » |
| `cycle-de-vie.svg` | « On ne paie et on n'annule qu'une commande Créée. Une fois annulée, elle est figée. Un état inventé est refusé. » |
| `request-flow.svg` | « La page prépare, l'action déroule, les règles vérifient, la mémoire range. » |
| `pay-order-sequence.svg` | « On traduit le montant, on lit la commande, on vérifie, on débite, on marque payée, on sauve. » |
| `adapter-swap.svg` | « On bascule deux interrupteurs. Les promesses restent les mêmes, donc les règles ne bougent pas. » |

Exports SVG : [`public/docs/`](../public/docs/) — affichés sur `/presentation`.

## Légende (correspondance code)

- **Domaine** — `src/domain/` : `Order`, statuts, `assertPayable`, `markPaid` ; pas de HTTP ni SDK.
- **Cas d’usage** — `src/application/` : `createOrder`, `getOrder`, `listOrders`, `payOrder`, `cancelOrder`.
- **Ports** — `src/application/ports.ts` : `OrderRepository`, `PaymentGateway`, `OrderIds` + `Result<T>`.
- **Adaptateurs** — `src/adapters/` : mémoire, Postgres, faux paiement, Stripe, `orderHttp`.
- **Composition** — `src/composition/bootstrap.ts` : câble les implémentations ; `bootstrapFromEnv` lit `ORDER_REPOSITORY` / `PAYMENT_GATEWAY`.