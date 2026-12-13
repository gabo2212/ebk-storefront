# AMAGOON / EBK Storefront

**Live demo:** [https://ebk-storefront.vercel.app](https://ebk-storefront.vercel.app)

AMAGOON is an Amazon-style meme storefront paired with a **hexagonal order module**—the boutique slice of a school TP on software architecture. Browse absurd EBK catalog items, secure the yams in a cart, and run orders through create → pay → cancel flows while the domain stays ignorant of React, HTTP, and payment SDKs.

## Features

| Area | What you get |
|------|----------------|
| **Catalog** | Categories, product detail, ratings (“W Chews”), conditions, delivery windows |
| **Search** | Client-side catalog search |
| **Cart & checkout** | Add items, adjust quantities, proceed to checkout |
| **Orders** | Create, pay (fake gateway in demo), cancel, list, and open order detail |
| **EBK terminology** | Amazon-parody copy (`web/terminology.ts`) wired through the shop UI |
| **Architecture deck** | Slide presentation at [`/presentation`](https://ebk-storefront.vercel.app/presentation) (diagram, ports, tests, adapter swap) |

## Stack

- **UI:** Vite, React, TypeScript, React Router
- **Tests:** Vitest (`tests/`)
- **Domain & application:** `src/` — entities, use cases, ports; adapters plug in at the edges

## Getting started

```bash
npm install
npm run dev      # local dev server (Vite)
npm test         # Vitest
npm run build    # typecheck + production build
```

Open the URL Vite prints (typically `http://localhost:5173`). Use `npm run preview` to serve the production build locally.

## Project layout

```
├── src/                    # Hexagon: domain, application use cases, adapters, bootstrap
│   ├── domain/
│   ├── application/
│   ├── adapters/           # Memory/Postgres repos, fake/Stripe payments, HTTP bridge
│   └── composition/        # bootstrap() / bootstrapFromEnv()
├── web/                    # React storefront, catalog, routes, presentation deck
├── docs/                   # Architecture Mermaid sources + [docs/architecture.md](./docs/architecture.md)
├── public/docs/            # SVG diagram exports for slides (`/presentation`)
├── public/products/        # Product images (.webp), mapped via web/product-image-map.json
├── tests/                  # Specs (e.g. catalog search)
└── scripts/                # Asset kit tooling (optional)
```

**Store routes:** `/` (home), `/product/:id`, `/cart`, `/checkout`, `/orders`, `/orders/:id`, `/presentation`.

## Orders in this demo

The live storefront wires **`bootstrap()`** with an in-browser **memory** order repository and a **fake** payment gateway (`web/store/client.ts`). Orders survive refreshes only for the lifetime of that tab session—by design for a static deploy.

To aim at real infrastructure, swap adapters in `src/composition/bootstrap.ts` or via env (`ORDER_REPOSITORY`, `PAYMENT_GATEWAY`, etc.): `MemoryOrderRepository` → `PostgresOrderRepository`, `FakePaymentGateway` → `StripePaymentGateway`. The application layer does not change.

## License

Private school project (`package.json` marks the package as private). See repo owner for reuse.