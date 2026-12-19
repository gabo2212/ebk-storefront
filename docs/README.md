# Documentation AMAGOON

## Architecture backend

Index principal : **[architecture.md](./architecture.md)** (légende code + scripts oraux).

### Diagrammes présentation

**Source de vérité :** les SVG sous `public/docs/` (affiche 16:9, typographie large, maintenus à la main pour `/presentation`). Les fichiers `docs/diagrams/*.mmd` restent des brouillons / notes ; ne pas les régénérer par-dessus les SVG sans refaire le layout paysage.

| Diagramme | Fichier | Script oral court |
|-----------|---------|-------------------|
| Les 5 boîtes | [`cinq-boites.mmd`](./diagrams/cinq-boites.mmd) | Règles → actions → contrats → technique → câblage. |
| Qui parle à qui | [`hexagonal-overview.mmd`](./diagrams/hexagonal-overview.mmd) | Boutique → moteur → règles + stockage + paiement. |
| Payer une commande | [`pay-order-sequence.mmd`](./diagrams/pay-order-sequence.mmd) | Lire, vérifier, débiter, marquer, sauver (rembourser si sauvegarde KO). |
| Boutique → module | [`request-flow.mmd`](./diagrams/request-flow.mmd) | Vitrine branchée au même moteur que les tests. |
| Changer la technique | [`adapter-swap.mmd`](./diagrams/adapter-swap.mmd) | Même métier ; mémoire/Postgres et faux/Stripe au choix. |

### Assets présentation

SVG servis par Vite : `/docs/*.svg` (fichiers sous `public/docs/`).

Pour modifier une diapo : éditer le SVG correspondant dans `public/docs/` (viewBox `0 0 1600 900`).