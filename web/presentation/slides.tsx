import type { ReactNode } from "react";
import { catalog } from "../catalog";

export type DeckSlide = {
  kicker?: string;
  title: string;
  lede?: string;
  body: ReactNode;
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
    lede: "Une fausse boutique en ligne, façon Amazon pour rire. Derrière, un vrai petit moteur qui gère les commandes.",
    body: (
      <>
        <Bullets
          items={[
            "Le client choisit des produits, remplit son panier et paie.",
            "Le sujet du TP : comment ce moteur est rangé à l'intérieur.",
            "Le but : des règles bien protégées, et une technique qu'on peut changer sans tout casser.",
          ]}
        />
        <p className="deck-foot">
          En ligne : <span className="deck-url">ebk-storefront.vercel.app</span>
        </p>
      </>
    ),
  },
  {
    kicker: "Le système",
    title: "Deux parties : la vitrine et le moteur",
    lede: "La vitrine, c'est ce qu'on voit. Le moteur, c'est ce qui décide.",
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
            "Créer une commande.",
            "La consulter, ou lister par état.",
            "La payer.",
            "L'annuler.",
          ],
        }}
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
    title: "Une commande, c'est quoi ?",
    lede: "Une fiche avec un numéro, des produits et un état.",
    body: (
      <Bullets
        items={[
          "Un numéro donné automatiquement : ORD-1001, ORD-1002…",
          "Des produits : lequel, combien, à quel prix.",
          "Les prix sont gardés en centimes : 89,90 $ devient 8 990. Aucune erreur d'arrondi.",
          "Un état, qui dit où elle en est.",
          "Une fois payée : un reçu, avec la référence du paiement et sa clé.",
        ]}
      />
    ),
  },
  {
    kicker: "Les commandes",
    title: "La vie d'une commande",
    lede: "Cinq états possibles. Les règles décident qui a le droit de passer où.",
    body: (
      <DeckFigure
        src="/docs/cycle-de-vie.svg"
        alt="Créée peut devenir Payée ou Annulée ; Payée peut devenir Expédiée puis Livrée ; un état inventé est refusé"
        caption="« On ne paie et on n'annule qu'une commande Créée. Une fois annulée, elle est figée. Un état inventé est refusé. »"
      />
    ),
  },
  {
    kicker: "Le trajet d'une demande · livrable 2",
    title: "Créer une commande, étape par étape",
    lede: "Le client clique sur « payer ». Voici le chemin de sa demande.",
    body: (
      <DeckFigure
        src="/docs/request-flow.svg"
        alt="Page Paiement, action créer, règles, promesse de stockage, mémoire ; si une règle dit non, rien n'est sauvé"
        caption="« La page prépare, l'action déroule, les règles vérifient, la mémoire range. »"
      />
    ),
  },
  {
    kicker: "Le trajet d'une demande · livrable 3",
    title: "Traduire à l'entrée et à la sortie",
    lede: "Une porte d'entrée web met la demande au bon format, puis traduit la réponse.",
    body: (
      <>
        <Split
          left={{
            title: "À l'entrée",
            items: [
              "« 89,90 $ » devient 8 990 centimes.",
              "Le texte « 1 » devient le nombre 1.",
              "Demande illisible : refusée tout de suite.",
            ],
          }}
          right={{
            title: "À la sortie",
            items: [
              "Tout va bien : la commande, avec son nouvel état.",
              "Introuvable : « la commande est introuvable ».",
              "Règle non respectée : un refus, avec la raison.",
            ],
          }}
        />
        <p className="deck-foot">
          Cette porte, c'est le fichier orderHttp.ts. La boutique, elle, appelle les actions directement.
        </p>
      </>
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
    kicker: "Le paiement",
    title: "Jamais deux débits",
    lede: "Chaque paiement porte une clé unique, comme un numéro de ticket (la « clé d'idempotence »).",
    body: (
      <Bullets
        items={[
          "La boutique crée une clé neuve à chaque clic sur « payer ».",
          "Même clé, commande déjà payée : on renvoie la commande telle quelle. Pas de second débit.",
          "Le faux service de paiement reconnaît aussi la clé : un seul débit enregistré.",
          "Avec un vrai service comme Stripe, on lui passera la même clé : il refusera de débiter deux fois.",
        ]}
      />
    ),
  },
  {
    kicker: "Le paiement · livrable 3",
    title: "Quand quelque chose tombe en panne",
    lede: "Le client reçoit toujours un message clair. Une commande n'est jamais à moitié payée.",
    body: (
      <Bullets
        items={[
          "Le paiement ne répond pas : rien n'est débité, la commande reste Créée.",
          "Le débit passe mais la sauvegarde plante : on rembourse tout de suite, la commande reste Créée.",
          "Le remboursement plante aussi : message « vérifier avant de réessayer », pour ne pas débiter deux fois.",
          "Le stockage ne répond pas : le client reçoit une erreur propre, rien ne casse.",
        ]}
      />
    ),
  },
  {
    kicker: "Le site et le moteur · livrable 5",
    title: "Comment le site parle au moteur",
    lede: "Le moteur est branché une seule fois, au démarrage. Ensuite, chaque page appelle une action.",
    body: (
      <Bullets
        items={[
          "Page Paiement : « créer », puis tout de suite « payer ».",
          "Mes commandes : « lister », avec un filtre par état.",
          "Détail d'une commande : « consulter ». Les boutons payer et annuler n'apparaissent que si elle est encore Créée.",
          "C'est exactement le même moteur que dans les tests.",
          "En démo, tout vit dans le navigateur : recharger la page efface les commandes.",
        ]}
      />
    ),
  },
  {
    kicker: "Les promesses · livrable 4",
    title: "Les promesses du moteur",
    lede: "Le moteur dit de quoi il a besoin, jamais avec quel outil. Dans le TP, une promesse s'appelle un « port ».",
    body: (
      <Bullets
        items={[
          "Stockage : lire, sauver, lister des commandes. (OrderRepository)",
          "Paiement : débiter, rembourser. (PaymentGateway)",
          "Numéros : donner le prochain numéro. (OrderIds)",
          "L'action « payer » demande « un service de paiement », pas « Stripe ». C'est pour ça qu'on peut changer d'outil.",
        ]}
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
          "Vrai Postgres plus tard : on garde ces tests, on en ajoute sur une vraie base.",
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
