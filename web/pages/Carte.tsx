import { carte, ledes } from "../placeholders";
import { Page } from "../ui";
import { Slot } from "../slot";

const rows = ["Domaine", "Cas d'utilisation", "Port", "Adaptateur", "Composition"] as const;
const columns = [
  ["Responsabilité", "role"],
  ["Ce qu'il connaît", "knows"],
  ["Ce qu'il ne doit pas connaître", "ignores"],
  ["Exemple", "example"],
] as const;

export function Carte() {
  return (
    <Page folio="01" kicker="Livrable 01" title="Carte des responsabilités" lede={ledes.carte}>
      <table className="spec">
        <caption>Élément, responsabilité, connaissances, limite, exemple.</caption>
        <thead>
          <tr>
            <th scope="col">Élément</th>
            {columns.map(([label]) => (
              <th key={label} scope="col">
                {label}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {rows.map((row) => (
            <tr key={row}>
              <th scope="row">{row}</th>
              {columns.map(([label, key]) => (
                <td key={label} data-label={label}>
                  <Slot>{carte[row][key]}</Slot>
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </Page>
  );
}