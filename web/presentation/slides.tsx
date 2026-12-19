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

function DeckFigure({
  src,
  alt,
  caption,
}: {
  src: string;
  alt: string;
  caption?: string;
}) {
  return (
    <figure className="deck-figure">
      <div className="deck-figure-frame">
        <img src={src} alt={alt} loading="lazy" decoding="async" />
      </div>
      {caption ? <figcaption className="deck-figure-caption">{caption}</figcaption> : null}
    </figure>
  );
}

function SlideBody({
  bullets,
  figure,
}: {
  bullets: string[];
  figure?: { src: string; alt: string; caption?: string };
}) {
  return (
    <>
      <Bullets items={bullets} />
      {figure ? <DeckFigure src={figure.src} alt={figure.alt} caption={figure.caption} /> : null}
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
    lede: "Cinq boîtes — un rôle chacune.",
    body: (
      <SlideBody
        bullets={[
          "Domaine — les règles (peut-on payer ?).",
          "Cas d’usage — une action du bout en bout.",
          "Ports — promesses sans dire « Postgres » ou « Stripe ».",
          "Adaptateurs — la technique concrète.",
          "Composition — on branche tout au démarrage.",
        ]}
        figure={{
          src: "/docs/cinq-boites.svg",
          alt: "Cinq couches : domaine, cas d’usage, ports, adaptateurs, composition",
          caption:
            "« De haut en bas : d’abord les règles, puis les actions, les contrats, les outils techniques, et enfin qui branche quoi. »",
        }}
      />
    ),
  },
  {
    kicker: "Livrable 02",
    title: "Le dessin du système",
    lede: "Qui parle à qui — en une phrase par flèche.",
    body: (
      <SlideBody
        bullets={[
          "La boutique demande une action au moteur.",
          "Le moteur vérifie les règles avant d’agir.",
          "Il passe par le stockage et le paiement — sans les nommer dans le code métier.",
        ]}
        figure={{
          src: "/docs/hexagonal-overview.svg",
          alt: "Flux simplifié : boutique, cas d’usage, règles, stockage, paiement",
          caption:
            "« Le site parle au moteur ; le moteur respecte les règles et utilise le stockage et le paiement comme des services branchés. »",
        }}
      />
    ),
  },
  {
    kicker: "Livrable 03",
    title: "Payer ORD-1042, 89,90 $",
    lede: "Cinq étapes — exemple du PDF (8 990 centimes).",
    body: (
      <SlideBody
        bullets={[
          "Charger la commande, vérifier qu’on peut payer.",
          "Débiter, marquer payée, sauvegarder.",
          "Si la sauvegarde échoue : rembourser et garder la commande en attente.",
        ]}
        figure={{
          src: "/docs/pay-order-sequence.svg",
          alt: "Étapes du paiement : charger, vérifier, débiter, marquer, sauver",
          caption:
            "« On lit la commande, on vérifie, on débite, on marque payé, on sauve. Si la sauvegarde plante, on annule le débit. »",
        }}
      />
    ),
  },
  {
    kicker: "Livrable 04",
    title: "Les contrats",
    lede: "Trois promesses — le métier ne dit pas « Stripe ».",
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
    lede: "Même moteur que les tests Vitest.",
    body: (
      <SlideBody
        bullets={[
          "Checkout et « mes commandes » passent par le même branchement.",
          "Le catalogue et la recherche restent côté vitrine seule.",
        ]}
        figure={{
          src: "/docs/request-flow.svg",
          alt: "De la vitrine React au moteur métier et aux adaptateurs",
          caption:
            "« La vitrine se branche une fois au démarrage, puis utilise le même moteur que les tests — mémoire et faux paiement en démo. »",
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
    lede: "Même cerveau — on change seulement les branchements.",
    body: (
      <SlideBody
        bullets={[
          "Au branchement : mémoire ou Postgres, faux paiement ou Stripe.",
          "Le code des règles et des cas d’usage ne bouge pas.",
        ]}
        figure={{
          src: "/docs/adapter-swap.svg",
          alt: "Même métier avec adaptateurs mémoire, Postgres, faux paiement ou Stripe",
          caption:
            "« On garde le même cerveau métier ; on branche soit la mémoire soit Postgres, soit le faux paiement soit Stripe. »",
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