# Documentation AMAGOON

## Architecture backend

Index principal : **[architecture.md](./architecture.md)**.

### Diagrammes (Mermaid source)

1. **Vue hexagonale** — [`diagrams/hexagonal-overview.mmd`](./diagrams/hexagonal-overview.mmd)  
   *Couches domaine · application · adaptateurs · composition ; dépendances vers le centre.*

2. **Flux de requête** — [`diagrams/request-flow.mmd`](./diagrams/request-flow.mmd)  
   *Vitrine (`StoreProvider`) ou HTTP → cas d’usage → ports → mémoire/fake ou Postgres/Stripe.*

3. **Séquence « payer »** — [`diagrams/pay-order-sequence.mmd`](./diagrams/pay-order-sequence.mmd)  
   *`payOrder` : get → règles domaine → `charge` → `markPaid` → `save` ; compensation `refund` si save échoue.*

4. **Changement d’adaptateur** — [`diagrams/adapter-swap.mmd`](./diagrams/adapter-swap.mmd)  
   *Variables d’environnement → `bootstrapFromEnv` ; signatures `OrderRepository` / `PaymentGateway` inchangées.*

### Assets présentation

SVG servis par Vite : `/docs/*.svg` (fichiers sous `public/docs/`).

Régénérer après modification d’un `.mmd` :

```bash
PUPPETEER_EXECUTABLE_PATH=/usr/bin/chromium npx -y @mermaid-js/mermaid-cli@11 \
  -i docs/diagrams/<nom>.mmd -o public/docs/<nom>.svg -b transparent
```