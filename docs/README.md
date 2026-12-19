# Documentation AMAGOON

## Architecture backend

Index principal : **[architecture.md](./architecture.md)** (légende code + scripts oraux).

### Diagrammes (sources Mermaid → SVG présentation)

| Diagramme | Fichier | Script oral court |
|-----------|---------|-------------------|
| Les 5 boîtes | [`cinq-boites.mmd`](./diagrams/cinq-boites.mmd) | Règles → actions → contrats → technique → câblage. |
| Qui parle à qui | [`hexagonal-overview.mmd`](./diagrams/hexagonal-overview.mmd) | Boutique → moteur → règles + stockage + paiement. |
| Payer une commande | [`pay-order-sequence.mmd`](./diagrams/pay-order-sequence.mmd) | Lire, vérifier, débiter, marquer, sauver (rembourser si sauvegarde KO). |
| Boutique → module | [`request-flow.mmd`](./diagrams/request-flow.mmd) | Vitrine branchée au même moteur que les tests. |
| Changer la technique | [`adapter-swap.mmd`](./diagrams/adapter-swap.mmd) | Même métier ; mémoire/Postgres et faux/Stripe au choix. |

### Assets présentation

SVG servis par Vite : `/docs/*.svg` (fichiers sous `public/docs/`).

Régénérer après modification d’un `.mmd` :

```bash
PUPPETEER_EXECUTABLE_PATH=/usr/bin/chromium npx -y @mermaid-js/mermaid-cli@11 \
  -i docs/diagrams/<nom>.mmd -o public/docs/<nom>.svg -b transparent -w 1400 -H 900
```