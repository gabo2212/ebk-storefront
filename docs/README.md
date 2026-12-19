# Documentation AMAGOON

## Architecture backend

Index principal : **[architecture.md](./architecture.md)** (légende code + scripts oraux).

### Diagrammes présentation

**Source de vérité :** les SVG sous `public/docs/` (affiche 16:9, typographie large, maintenus à la main pour `/presentation`). Les fichiers `docs/diagrams/*.mmd` restent des brouillons / notes ; ne pas les régénérer par-dessus les SVG sans refaire le layout paysage.

| Diapo | SVG (`public/docs/`) | Script oral court |
|-------|----------------------|-------------------|
| 3 · Cinq rôles | `cinq-boites.svg` | Règles, actions, promesses, outils, tableau de branchement : un travail chacun. |
| 4 · Qui a besoin de qui | `hexagonal-overview.svg` | Les outils pointent vers les promesses ; les règles n'ont besoin de personne. |
| 6 · La vie d'une commande | `cycle-de-vie.svg` | On ne paie et on n'annule qu'une commande Créée ; annulée = figée ; état inventé refusé. |
| 7 · Créer une commande | `request-flow.svg` | Page, action, règles, promesse de stockage, mémoire ; si une règle dit non, rien n'est sauvé. |
| 9 · Payer ORD-1042 | `pay-order-sequence.svg` | Traduire, lire, vérifier, débiter, marquer payée, sauver. |
| 14 · Changer d'outil | `adapter-swap.svg` | Seul `bootstrap.ts` change : mémoire/Postgres, faux paiement/Stripe. |

Les fichiers `docs/diagrams/*.mmd` sont d'anciens brouillons ; les SVG font foi.

### Assets présentation

SVG servis par Vite : `/docs/*.svg` (fichiers sous `public/docs/`).

Pour modifier une diapo : éditer le SVG correspondant dans `public/docs/` (viewBox `0 0 1600 900`).