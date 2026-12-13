import type { ReactNode } from "react";
import { catalog } from "../catalog";

export type DeckSlide = {
  kicker?: string;
  title: string;
  lede?: string;
  body: ReactNode;
};

function Bullets({ items }: { items: string[] }) {
  return (
    <ul className="deck-bullets deck-bullets-tight">
      {items.map((item) => (
        <li key={item}>{item}</li>
      ))}
    </ul>
  );
}

function DeckFigure({ src, alt }: { src: string; alt: string }) {
  return (
    <figure className="deck-figure">
      <img src={src} alt={alt} loading="lazy" decoding="async" />
    </figure>
  );
}

function SlideBody({ bullets, figure }: { bullets: string[]; figure?: { src: string; alt: string } }) {
  return (
  <>
      <Bullets items={bullets} />
      {figure ? <DeckFigure src={figure.src} alt={figure.alt} /> : null}
    </>
  );
}

export const slides: DeckSlide[] = [
  {
    kicker: "Bienvenue",
    title: "AMAGOON",
    lede: "Une fausse boutique en ligne — vibe parodique, vraie navigation.",
    body: (
      <Bullets
        items={[
          "Accueil : catalogue, catégories, pastilles EBK, éditions limitées.",
          "Recherche, fiches produit, « déjà regardé ».",
          "Panier → checkout → payer ou annuler si encore en attente.",
          `Mes commandes : historique (${catalog.length} SKU pour tester).`,
          "Diapos suivantes = architecture TP. ← → pour avancer.",
        ]}
      />
    ),
  },
  {
    kicker: "Livrable 01",
    title: "Qui fait quoi",
    lede: "Cinq couches — un rôle chacune.",
    body: (
      <Bullets
        items={[
          "Domaine — règles commande (payer ? annuler ?). Pas de site ni de DB.",
          "Cas d’usage — une action complète : créer, voir, lister, payer, annuler.",
          "Port — contrat (« je stocke » / « je débite ») sans dire comment.",
          "Adaptateur — mémoire, faux paiement, HTTP : la technique.",
          "Composition — au démarrage : on branche les bons adaptateurs.",
        ]}
      />
    ),
  },
  {
    kicker: "Livrable 02",
    title: "Le dessin du système",
    lede: "Requête ↓ · dépendances → règles.",
    body: (
      <SlideBody
        bullets={[
          "Client — « payer » → id, centimes, clé anti-doublon.",
          "Cas d’usage — lire, vérifier, débiter, sauver.",
          "Domaine — statut et montant OK ? (pas que dans le HTML).",
          "Contrats — stockage + paiement, pas Postgres/Stripe nommés.",
          "Adaptateurs — mémoire + faux paiement en démo.",
        ]}
        figure={{
          src: "/docs/hexagonal-overview.svg",
          alt: "Vue hexagonale : vitrine, cas d’usage, domaine, adaptateurs, bootstrap",
        }}
      />
    ),
  },
  {
    kicker: "Livrable 03",
    title: "Payer ORD-1042, 89,90 $",
    lede: "Scénario PDF — 89,90 $ = 8 990 centimes.",
    body: (
      <SlideBody
        bullets={[
          "Entrée — checkout ou API : ORD-1042, 89,90 $ (8 990 ¢).",
          "Cas payOrder — get → assertPayable → charge → markPaid → save.",
          "Ports — OrderRepository · PaymentGateway (pas Stripe dans l’app).",
          "Sortie — PAID ou Result d’erreur ; refund si save échoue.",
        ]}
        figure={{
          src: "/docs/pay-order-sequence.svg",
          alt: "Séquence payer ORD-1042 : payOrder, domaine, repository, gateway",
        }}
      />
    ),
  },
  {
    kicker: "Livrable 04",
    title: "Les contrats",
    lede: "Trois interfaces · « payer » ne voit pas Stripe.",
    body: (
      <Bullets
        items={[
          "OrderRepository — get · save · list (mémoire / Postgres / test panne).",
          "PaymentGateway — charge · refund (faux paiement / Stripe).",
          "OrderIds — next() à la création.",
          "Erreurs propres : introuvable, stockage down, paiement down.",
          "Idée classe : coder contre les promesses, brancher l’outil après.",
        ]}
      />
    ),
  },
  {
    kicker: "Livrable 05",
    title: "Le code, en bref",
    lede: "Arborescence minimale du TP.",
    body: (
      <Bullets
        items={[
          "domain/ — commande + règles de statut.",
          "application/ — un fichier par action + ports + Result.",
          "adapters/ — mémoire, faux paiement, orderHttp.",
          "composition/bootstrap — injection (env pour Postgres/Stripe).",
          "tests/behavior.spec.ts — liste de comportements du PDF.",
        ]}
      />
    ),
  },
  {
    kicker: "Livrable 05 · vitrine",
    title: "De la boutique au module",
    lede: "Même moteur que les tests.",
    body: (
      <SlideBody
        bullets={[
          "Checkout — crée la commande depuis le panier.",
          "Payer — montant + clé anti-doublon.",
          "Mes commandes — lister / détail par statut.",
          "Catalogue & recherche — vitrine seule (hors module).",
        ]}
        figure={{
          src: "/docs/request-flow.svg",
          alt: "Flux vitrine React vers bootstrap et adaptateurs mémoire ou Postgres",
        }}
      />
    ),
  },
  {
    kicker: "Livrable 06",
    title: "Les tests",
    lede: "npm test — pas de navigateur, pas de Postgres.",
    body: (
      <Bullets
        items={[
          "Commande — au moins 1 produit OK ; vide / qty ≤ 0 / statut faux → refus.",
          "Payer — seulement CREATED ; idempotence (1 débit) ; annulée → non.",
          "Annuler — PAID / expédiée → refus.",
          "Flux mémoire complet — create · pay · list · cancel.",
          "Save qui plante — erreur + tentative refund (reste CREATED).",
          "Bonus — parcours HTTP ORD-1042 + tests de frontières d’imports.",
        ]}
      />
    ),
  },
  {
    kicker: "Livrable 07",
    title: "Changer sans tout casser",
    lede: "Mémoire → Postgres · faux → vrai paiement.",
    body: (
      <SlideBody
        bullets={[
          "bootstrapFromEnv — ORDER_REPOSITORY · PAYMENT_GATEWAY.",
          "Contrats identiques — signatures inchangées.",
          "Domaine intact — pas de marque Postgres/Stripe.",
          "behavior.spec inchangé — nouveaux constructeurs seulement.",
        ]}
        figure={{
          src: "/docs/adapter-swap.svg",
          alt: "Changement d’adaptateur via variables d’environnement et bootstrap",
        }}
      />
    ),
  },
  {
    kicker: "Livrable 08",
    title: "Démo 5–10 min",
    lede: "Fil rouge oral + site live.",
    body: (
      <Bullets
        items={[
          "Diagramme + parcours ORD-1042 (ou live checkout).",
          "Montrer où les règles refusent (domain/order).",
          "Direction des dépendances — interfaces au centre.",
          "npm test : 1 vert + 1 refus.",
          "Swap adaptateur (bootstrap / env) puis / → panier → payer → commandes.",
        ]}
      />
    ),
  },
] satisfies DeckSlide[];