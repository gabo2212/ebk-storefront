import { ledes, parcoursSteps } from "../placeholders";
import { Page } from "../ui";
import { Slot } from "../slot";

const steps = [
  "Quel composant reçoit la demande ?",
  "Comment les données d'entrée sont-elles transformées ?",
  "Quel cas d'utilisation est appelé ?",
  "Quel port de paiement et quel port de persistance sont utilisés ?",
  "Où le domaine vérifie que la commande peut être payée ?",
  "Quel adaptateur appelle le fournisseur, et lequel sauvegarde ?",
  "Quelle réponse revient à l'interface ?",
  "Que retourne-t-on si le paiement ou le dépôt est indisponible ?",
];

export function Parcours() {
  return (
    <Page folio="03" kicker="Livrable 03" title="Parcours d'une commande" lede={ledes.parcours}>
      <blockquote className="scenario">
        <p>Un client demande de payer la commande ORD-1042 pour un montant de 89,90 $.</p>
      </blockquote>
      <ol className="steps">
        {steps.map((step, index) => (
          <li key={step}>
            <p className="node-index">0{index + 1}</p>
            <h2>{step}</h2>
            <p>
              <Slot>{parcoursSteps[index]}</Slot>
            </p>
          </li>
        ))}
      </ol>
    </Page>
  );
}