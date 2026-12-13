/** Contenu livrables TP — aligné sur `src/` et `tests/behavior.spec.ts`. */

export const cover = {
  headline: "Boutique inspirée Amazon + module commandes hexagonal",
  sentence:
    "Vitrine React à `/` (catalogue, recherche, panier) branchée sur create · get · list · pay · cancel. Démo mémoire + FakePaymentGateway.",
  ctaPrimary: "Ouvrir la boutique",
  ctaSecondary: "Voir la présentation",
} as const;

export const ledes = {
  carte: "Chaque couche a un seul rôle ; le domaine ne voit ni React ni PostgreSQL.",
  diagramme: "Requête descend ; les dépendances pointent vers le domaine.",
  parcours: "Paiement de ORD-1042 à 89,90 $ — de la vitrine (ou HTTP) jusqu'à la persistance.",
  contrats: "Trois ports : dépôt, paiement, identifiants. Les cas d'utilisation ne connaissent que les interfaces.",
  module: "Arborescence minimale : domaine, application, adaptateurs, composition.",
  tests: "Vitest sans serveur Web ni PostgreSQL — domaine, cas d'utilisation, frontières d'architecture.",
  remplacement: "Changer `bootstrap.ts` / `bootstrapFromEnv` : mémoire → Postgres, faux → Stripe.",
  presentation: "5–10 min : diagramme, parcours, règles, dépendances, tests, swap adaptateur, démo `/`.",
  missing: "Cette route n'existe plus — la boutique est à `/`, les livrables au deck `/presentation`.",
  footer: "TP Architecture boutique — AMAGOON.",
} as const;

export const carte = {
  Domaine: {
    role: "Invariants sur Order, OrderItem, états CREATED→DELIVERED et transitions.",
    knows: "Vocabulaire métier, DomainError, totaux en centimes.",
    ignores: "React, Express, HTTP, SQL, Stripe, fichiers `adapters/`.",
    example: "assertPayable / markPaid refusent si status ≠ CREATED ou montant incorrect.",
  },
  "Cas d'utilisation": {
    role: "Orchestrer une intention : créer, consulter, lister, payer, annuler.",
    knows: "DTO d'entrée, Result<T>, interfaces OrderRepository & PaymentGateway.",
    ignores: "Implémentations mémoire/Postgres, SDK Stripe, composants UI.",
    example: "payOrder charge via le port, markPaid au domaine, puis orders.save.",
  },
  Port: {
    role: "Contrat de dépendance sortante (persistance, paiement, ids).",
    knows: "Signatures get · save · list, charge · refund, next().",
    ignores: "Choix mémoire vs SQL ou fournisseur de paiement.",
    example: "PaymentGateway.charge(orderId, amountCents, idempotencyKey).",
  },
  Adaptateur: {
    role: "Implémentation technique d'un port.",
    knows: "API framework, formats JSON, connexion DB ou sandbox Stripe.",
    ignores: "Séquence métier et règles dans le domaine.",
    example: "MemoryOrderRepository, FakePaymentGateway, orderHttp.createHttp.",
  },
  Composition: {
    role: "Choisir les adaptateurs et les injecter dans les cas d'utilisation.",
    knows: "Constructeurs concrets et variables d'environnement.",
    ignores: "Règles métier à l'intérieur des entités.",
    example: "bootstrap() → mémoire + faux paiement ; bootstrapFromEnv() → Postgres/Stripe.",
  },
} as const;

export const diagramNodes = [
  "orderHttp (ou StoreProvider) : JSON / panier → CreateOrderInput ou PayOrderInput.",
  "payOrder : get → assertPayable (domaine) → charge → markPaid → save.",
  "assertPayable, markPaid, cancelOrder : statuts, montant, idempotence.",
  "OrderRepository + PaymentGateway (ports.ts) — aucune classe mémoire/SQL ici.",
  "MemoryOrderRepository.save / FakePaymentGateway.charge ; erreurs → Result ou HTTP 502/503.",
] as const;

export const diagramCallouts = {
  composition:
    "Uniquement `src/composition/bootstrap.ts` instancie MemoryOrderRepository, PostgresOrderRepository, FakePaymentGateway, StripePaymentGateway.",
  failure:
    "Si save échoue après charge : refund via le port paiement, commande CREATED conservée, code PERSISTENCE_FAILED — pas de double débit si on réutilise la même clé.",
} as const;

export const parcoursSteps = [
  "React checkout ou `app.http.pay('ORD-1042', body)` (adaptateur d'entrée).",
  "orderHttp parse amount « 89,90 $ » → 8990 centimes + idempotencyKey pay-1042.",
  "payOrder({ orders, payments }, input).",
  "PaymentGateway.charge · OrderRepository.get puis .save.",
  "assertPayable(existing, 8990, key) dans domain/order.ts avant le débit.",
  "FakePaymentGateway.charge → providerRef ; MemoryOrderRepository.save(order PAID).",
  "HTTP 200 + Order { status: PAID } ou Result.ok côté vitrine.",
  "PAYMENT_UNAVAILABLE (502) si charge échoue ; PERSISTENCE_FAILED (503) + refund si save échoue.",
] as const;

export const moduleFiles: Record<string, string> = {
  "src/domain/order.ts": "Agrégat, états, validateItems, assertPayable, markPaid, cancelOrder",
  "src/domain/errors.ts": "DomainError typées (codes métier)",
  "src/application/ports.ts": "OrderRepository, PaymentGateway, OrderIds, ChargeReceipt",
  "src/application/result.ts": "ok / fail pour les cas d'utilisation",
  "src/application/createOrder.ts": "Création + id via OrderIds",
  "src/application/getOrder.ts": "Consultation par id",
  "src/application/listOrders.ts": "Liste filtrée par statut",
  "src/application/payOrder.ts": "Paiement, idempotence, compensation refund",
  "src/application/cancelOrder.ts": "Annulation si autorisée",
  "src/adapters/memoryOrderRepository.ts": "Dépôt en mémoire (démo & tests)",
  "src/adapters/fakePaymentGateway.ts": "Paiement simulé + hooks de panne",
  "src/adapters/failingOrderRepository.ts": "Wrapper pour tester PERSISTENCE_FAILED",
  "src/adapters/postgresOrderRepository.ts": "Stub Postgres (env DATABASE_URL)",
  "src/adapters/stripePaymentGateway.ts": "Stub Stripe (env STRIPE_SECRET_KEY)",
  "src/adapters/systemOrderIds.ts": "Génération d'identifiants",
  "src/adapters/orderHttp.ts": "Adaptateur HTTP : create, get, list, pay, cancel",
  "src/composition/bootstrap.ts": "Câblage + bootstrapFromEnv",
  "tests/behavior.spec.ts": "Domaine, cas, ORD-1042, remplacement, frontières",
};

export const testNotes: Record<string, string> = {
  "Création avec au moins un produit": "buildNewOrder — status CREATED",
  "Refus d'une commande sans produit": "EMPTY_ORDER",
  "Refus d'une quantité nulle ou négative": "message « strictement positif »",
  "Refus d'un état inconnu": "parseStatus / listOrders → UNKNOWN_STATUS",
  "Refus de payer une commande qui n'est pas CREATED": "NOT_PAYABLE, une seule charge",
  "Refus d'annuler une commande PAID": "NOT_CANCELLABLE (PAID, SHIPPED, DELIVERED)",
  "Paiement idempotent avec la même clé": "même clé → un seul charge, ordre PAID",
  "Impossibilité de modifier une commande CANCELLED": "replaceItems / cancelOrder → DomainError",
  "Réussite avec l'adaptateur mémoire": "bootstrap() — create, pay, list, cancel",
  "Réponse contrôlée si l'adaptateur de persistance échoue": "FailingOrderRepository + refund, reste CREATED",
} as const;

export const remplacementAnswers = [
  "`src/composition/bootstrap.ts` et `bootstrapFromEnv` — constructeurs d'adaptateurs seulement.",
  "OrderRepository, PaymentGateway, OrderIds : signatures inchangées dans ports.ts.",
  "Règles dans domain/ + orchestration application/ ; tests « frontières d'architecture » l'imposent.",
  "Tout `behavior.spec.ts` (domaine, cas, ORD-1042, stubs Postgres/Stripe).",
  "Tests de contrat DB réelle, sandbox Stripe, migrations SQL.",
  "idempotencyKey sur charge ; enregistrer payment sur l'ordre ; payOrder refuse un second débit si déjà PAID avec la même clé.",
] as const;

export const presentationNotes = [
  "Slide diagramme : flux Interface → cas → domaine → ports → adaptateurs.",
  "Parcours ORD-1042 ou checkout live sur `/checkout`.",
  "Ouvrir domain/order.ts : assertPayable, cancelOrder.",
  "Flèches vers le domaine ; PayOrder dépend de PaymentGateway, pas StripePaymentGateway.",
  "`npm test` : un succès mémoire + un refus (ex. payer deux fois).",
  "bootstrapFromEnv : ORDER_REPOSITORY=postgres, PAYMENT_GATEWAY=stripe.",
] as const;