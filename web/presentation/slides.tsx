import type { ReactNode } from "react";
import { catalog } from "../catalog";

export type DeckSlide = {
  kicker?: string;
  title: string;
  lede?: string;
  variant?: "cover";
  body?: ReactNode;
};

function Bullets({ items }: { items: ReactNode[] }) {
  return (
    <ul className="deck-bullets deck-bullets-tight">
      {items.map((item, index) => (
        <li key={index}>{item}</li>
      ))}
    </ul>
  );
}

function Numbered({ items }: { items: ReactNode[] }) {
  return (
    <ol className="deck-numbered">
      {items.map((item, index) => (
        <li key={index}>{item}</li>
      ))}
    </ol>
  );
}

function Split({
  left,
  right,
}: {
  left: { title: string; items: ReactNode[] };
  right: { title: string; items: ReactNode[] };
}) {
  return (
    <div className="deck-split">
      {[left, right].map((col) => (
        <section key={col.title} className="deck-col">
          <h2>{col.title}</h2>
          <Bullets items={col.items} />
        </section>
      ))}
    </div>
  );
}

function DeckFigure({ src, alt, caption }: { src: string; alt: string; caption: string }) {
  return (
    <figure className="deck-figure">
      <div className="deck-figure-frame">
        <img src={src} alt={alt} decoding="async" />
      </div>
      <figcaption className="deck-figure-caption">{caption}</figcaption>
    </figure>
  );
}

export const slides: DeckSlide[] = [
  {
    kicker: "Présentation du TP",
    title: "AMAGOON",
    lede: "Une boutique en ligne de démo et son moteur de commandes en architecture hexagonale.",
    variant: "cover",
    body: (
      <p className="deck-foot">
        En ligne : <span className="deck-url">ebk-storefront.vercel.app</span>
      </p>
    ),
  },
  {
    kicker: "Le système",
    title: "La vitrine et le moteur",
    lede: "La vitrine, c'est ce qu'on voit\u00A0; le moteur, c'est ce qui décide.",
    body: (
      <Split
        left={{
          title: "La vitrine",
          items: [
            `Le catalogue : ${catalog.length} produits.`,
            "La recherche et les fiches produit.",
            "Le panier, gardé dans l'onglet du navigateur.",
          ],
        }}
        right={{
          title: "Le moteur",
          items: [
            "Créer, consulter, lister par état, payer et annuler une commande.",
            "Le sujet du TP : comment ce moteur est rangé à l'intérieur.",
            "Des règles bien protégées, et une technique qu'on peut changer sans tout casser.",
          ],
        }}
      />
    ),
  },
  {
    kicker: "La stack",
    title: "Stack technique",
    lede: "Cinq briques : React + Vite, moteur TypeScript pur, adaptateurs mémoire/simulés, Vercel.",
    body: (
      <DeckFigure
        src="/docs/tech-stack.svg"
        alt="Stack technique : Vercel sert React 19 et Vite 6 avec React Router 7 ; la vitrine appelle le moteur TypeScript 5 pur testé avec Vitest 3 ; adaptateurs MemoryOrderRepository (PostgresOrderRepository en stub) et FakePaymentGateway (StripePaymentGateway en stub)"
        caption="« En démo : stockage mémoire et faux paiement. Postgres et Stripe ont déjà leur adaptateur prêt, mais pas encore branché. »"
      />
    ),
  },
  {
    kicker: "Le système · livrable 1",
    title: "Cinq rôles dans le moteur",
    lede: "Chaque partie a un seul travail. Le mot du TP est entre parenthèses.",
    body: (
      <DeckFigure
        src="/docs/cinq-boites.svg"
        alt="Cinq rôles : les règles (domaine), les actions (cas d'usage), les promesses (ports), les outils (adaptateurs), le tableau de branchement (composition)"
        caption="« Les règles disent oui ou non. Les actions déroulent une demande. Les promesses disent ce qu'il faut. Les outils le font. Le tableau de branchement choisit les outils. »"
      />
    ),
  },
  {
    kicker: "Le système · livrable 2",
    title: "Qui a besoin de qui",
    lede: "Une flèche veut dire « a besoin de ». Les règles n'ont besoin de personne.",
    body: (
      <DeckFigure
        src="/docs/hexagonal-overview.svg"
        alt="Le site appelle les actions ; les actions utilisent les règles et les promesses ; les outils tiennent les promesses ; le tableau de branchement branche les actions et les outils"
        caption="« Les outils pointent vers les promesses, jamais l'inverse. On peut donc changer un outil sans toucher aux règles. »"
      />
    ),
  },
  {
    kicker: "Les commandes",
    title: "Une commande et sa vie",
    lede: "Un numéro auto (ORD-1001…), des prix en centimes (89,90 $ → 8 990, sans arrondi), un reçu, et cinq états contrôlés par les règles.",
    body: (
      <DeckFigure
        src="/docs/cycle-de-vie.svg"
        alt="Créée peut devenir Payée ou Annulée ; Payée peut devenir Expédiée puis Livrée ; un état inventé est refusé"
        caption="« On ne paie et on n'annule qu'une commande Créée. Une fois annulée, elle est figée. Un état inventé est refusé. »"
      />
    ),
  },
  {
    kicker: "Le trajet d'une demande · livrables 2 & 3",
    title: "Créer une commande et traduire entrée / sortie",
    lede: "À l'entrée, orderHttp.ts traduit (« 89,90 $ » → 8 990 centimes, « 1 » → 1) ; à la sortie : état, introuvable ou refus. La boutique appelle les actions directement.",
    body: (
      <DeckFigure
        src="/docs/request-flow.svg"
        alt="Page Paiement, action créer, règles, promesse de stockage, mémoire ; si une règle dit non, rien n'est sauvé"
        caption="« La page prépare, l'action déroule, les règles vérifient, la mémoire range. »"
      />
    ),
  },
  {
    kicker: "Le paiement · livrable 3",
    title: "Payer ORD-1042 : 89,90 $",
    lede: "Six étapes. Si une seule bloque, rien n'est payé.",
    body: (
      <DeckFigure
        src="/docs/pay-order-sequence.svg"
        alt="Traduire 89,90 $ en 8 990, lire ORD-1042, vérifier, débiter, marquer Payée, sauver ; réponse : ORD-1042 est Payée"
        caption="« On traduit le montant, on lit la commande, on vérifie, on débite, on marque payée, on sauve. »"
      />
    ),
  },
  {
    kicker: "Le paiement · livrable 3",
    title: "Jamais deux débits, même en cas de panne",
    lede: "Une clé unique (idempotence) évite les doubles débits, et une commande n'est jamais à moitié payée.",
    body: (
      <Split
        left={{
          title: "Jamais deux débits",
          items: [
            "La boutique crée une clé neuve à chaque clic sur « payer ».",
            "Même clé, commande déjà payée : on renvoie la commande telle quelle, sans second débit.",
            "Le service de paiement reconnaît la clé : un seul débit.",
          ],
        }}
        right={{
          title: "En cas de panne",
          items: [
            "Paiement ne répond pas : rien n'est débité, la commande reste Créée.",
            "Débit OK mais sauvegarde plante : on rembourse tout de suite, elle reste Créée.",
            "Remboursement plante aussi : « vérifier avant de réessayer ». Stockage HS : erreur propre.",
          ],
        }}
      />
    ),
  },
  {
    kicker: "Le site et les promesses · livrables 4 & 5",
    title: "Le site, le moteur et ses promesses",
    lede: "Branché une seule fois au démarrage. Le moteur dit de quoi il a besoin (les «\u00A0ports\u00A0»), jamais avec quel outil.",
    body: (
      <Split
        left={{
          title: "Le site parle au moteur",
          items: [
            "Paiement : « créer », puis tout de suite « payer ».",
            "Mes commandes : « lister », avec un filtre par état.",
            "Détail : « consulter » ; payer et annuler seulement si Créée.",
            "Même moteur partagé entre la boutique et les tests.",
          ],
        }}
        right={{
          title: "Les promesses (ports)",
          items: [
            "Stockage : lire, sauver, lister. (OrderRepository)",
            "Paiement : débiter, rembourser. (PaymentGateway)",
            "Numéros : donner le prochain numéro. (OrderIds)",
            "« Payer » demande un service de paiement, pas « Stripe ».",
          ],
        }}
      />
    ),
  },
  {
    kicker: "Changer la technique · livrable 7",
    title: "Changer d'outil sans toucher aux règles",
    lede: "Un seul fichier change : le tableau de branchement.",
    body: (
      <DeckFigure
        src="/docs/adapter-swap.svg"
        alt="Le tableau de branchement bascule la mémoire vers Postgres et le faux paiement vers Stripe ; règles, actions et promesses ne changent pas"
        caption="« On bascule deux interrupteurs. Les promesses restent les mêmes, donc les règles ne bougent pas. »"
      />
    ),
  },
  {
    kicker: "Les tests · livrable 6",
    title: "Les tests : 21 vérifications",
    lede: "On tape « npm test ». Sans navigateur ni base de données, en moins d'une seconde.",
    body: (
      <Bullets
        items={[
          "Règles : commande vide, quantité à 0 ou négative, état inventé : refusés.",
          "Paiement : commande annulée ou déjà payée : refusé. Même clé deux fois : un seul débit.",
          "Pannes : un faux stockage plante exprès, et le moteur répond proprement.",
          "Frontières : le code des règles et des actions ne cite jamais le site, Postgres ou Stripe.",
          "Base réelle plus tard : ces 21 tests restent, on ajoute des tests d'intégration.",
        ]}
      />
    ),
  },
  {
    kicker: "Démo · livrable 8",
    title: "Démo en direct",
    lede: "ebk-storefront.vercel.app, puis le terminal.",
    body: (
      <Numbered
        items={[
          "Ajouter un produit au panier, payer : la commande passe à Payée (Paid).",
          "Ouvrir la commande : on voit le reçu et la clé du paiement. Plus de bouton annuler.",
          "Mes commandes : filtrer par état.",
          "Terminal, npm test : ORD-1042 est payée (test valide), puis son annulation est refusée (test refusé).",
        ]}
      />
    ),
  },
] satisfies DeckSlide[];
