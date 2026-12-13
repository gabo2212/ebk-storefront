import { diagramCallouts, diagramNodes, ledes } from "../placeholders";
import { Page } from "../ui";
import { Slot } from "../slot";

const nodes = [
  { name: "Interface ou API", tag: "Transformation de la requête" },
  { name: "Cas d'utilisation", tag: "Coordination" },
  { name: "Domaine", tag: "Règles métier" },
  { name: "Port de persistance", tag: "Contrat" },
  { name: "Adaptateur mémoire ou SQL", tag: "Sauvegarde" },
];

export function Diagramme() {
  return (
    <Page folio="02" kicker="Livrable 02" title="Diagramme" lede={ledes.diagramme}>
      <figure className="diagram">
        <figcaption className="diagram-legend">
          <span>Trait plein, vers le bas : requête</span>
          <span>Trait tireté, vers le haut : dépendance</span>
        </figcaption>
        <ol className="spine">
          {nodes.map((node, index) => (
            <li key={node.name}>
              <article className="node">
                <p className="node-index">0{index + 1}</p>
                <h2>{node.name}</h2>
                <p className="node-tag">{node.tag}</p>
                <p>
                  <Slot>{diagramNodes[index]}</Slot>
                </p>
              </article>
              {index < nodes.length - 1 ? (
                <p className="connector" aria-hidden="true">
                  <span className="down">Requête</span>
                  <span className="up">Dépendance</span>
                </p>
              ) : null}
            </li>
          ))}
        </ol>
        <div className="callouts">
          <article>
            <h2>Composition</h2>
            <p className="node-tag">Choix des dépendances concrètes</p>
            <p>
              <Slot>{diagramCallouts.composition}</Slot>
            </p>
          </article>
          <article className="failure">
            <h2>Si le dépôt échoue</h2>
            <p className="node-tag">Réponse contrôlée</p>
            <p>
              <Slot>{diagramCallouts.failure}</Slot>
            </p>
          </article>
        </div>
      </figure>
    </Page>
  );
}