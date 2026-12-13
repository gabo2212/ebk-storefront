import { ledes, presentationNotes } from "../placeholders";
import { Page } from "../ui";
import { Slot } from "../slot";

const beats = [
  "Présenter le diagramme",
  "Montrer le parcours d'une requête",
  "Montrer où les règles métier sont protégées",
  "Expliquer la direction des dépendances",
  "Lancer un test valide et un test refusé",
  "Expliquer le remplacement de l'adaptateur de persistance",
];

export function Presentation() {
  return (
    <Page folio="08" kicker="Livrable 08 · 5 à 10 min" title="Présentation" lede={ledes.presentation}>
      <ol className="steps">
        {beats.map((beat, index) => (
          <li key={beat}>
            <p className="node-index">0{index + 1}</p>
            <h2>{beat}</h2>
            <p>
              <Slot>{presentationNotes[index]}</Slot>
            </p>
          </li>
        ))}
      </ol>
    </Page>
  );
}