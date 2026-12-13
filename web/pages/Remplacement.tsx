import { ledes, remplacementAnswers } from "../placeholders";
import { Page } from "../ui";
import { Slot } from "../slot";

const questions = [
  "Quel fichier ou module change ?",
  "Quel contrat reste identique ?",
  "Pourquoi le domaine ne change pas ?",
  "Quels tests doivent être conservés ?",
  "Quels tests supplémentaires seraient nécessaires pour l'adaptateur réel ?",
  "Comment éviter de débiter deux fois le client ?",
];

export function Remplacement() {
  return (
    <Page folio="07" kicker="Livrable 07" title="Remplacement d'un adaptateur" lede={ledes.remplacement}>
      <ol className="steps">
        {questions.map((question, index) => (
          <li key={question}>
            <p className="node-index">0{index + 1}</p>
            <h2>{question}</h2>
            <p>
              <Slot>{remplacementAnswers[index]}</Slot>
            </p>
          </li>
        ))}
      </ol>
    </Page>
  );
}