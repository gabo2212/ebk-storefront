import { ledes, testNotes } from "../placeholders";
import { Page } from "../ui";
import { Slot } from "../slot";

const checks = [
  "Création avec au moins un produit",
  "Refus d'une commande sans produit",
  "Refus d'une quantité nulle ou négative",
  "Refus d'un état inconnu",
  "Refus de payer une commande qui n'est pas CREATED",
  "Refus d'annuler une commande PAID",
  "Paiement idempotent avec la même clé",
  "Impossibilité de modifier une commande CANCELLED",
  "Réussite avec l'adaptateur mémoire",
  "Réponse contrôlée si l'adaptateur de persistance échoue",
] as const;

export function TestsPage() {
  return (
    <Page folio="06" kicker="Livrable 06" title="Tests" lede={ledes.tests}>
      <p className="command">
        <code>npm test</code>
      </p>
      <ol className="checks">
        {checks.map((check) => (
          <li key={check}>
            <h2>{check}</h2>
            <p>
              <Slot>{testNotes[check]}</Slot>
            </p>
          </li>
        ))}
      </ol>
    </Page>
  );
}