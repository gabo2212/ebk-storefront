import { ledes, moduleFiles } from "../placeholders";
import { Page } from "../ui";
import { Slot } from "../slot";

const groups = [
  {
    name: "Domaine",
    files: ["src/domain/errors.ts", "src/domain/order.ts"],
  },
  {
    name: "Cas d'utilisation",
    files: [
      "src/application/ports.ts",
      "src/application/result.ts",
      "src/application/createOrder.ts",
      "src/application/getOrder.ts",
      "src/application/listOrders.ts",
      "src/application/payOrder.ts",
      "src/application/cancelOrder.ts",
    ],
  },
  {
    name: "Adaptateurs",
    files: [
      "src/adapters/memoryOrderRepository.ts",
      "src/adapters/fakePaymentGateway.ts",
      "src/adapters/failingOrderRepository.ts",
      "src/adapters/postgresOrderRepository.ts",
      "src/adapters/stripePaymentGateway.ts",
      "src/adapters/systemOrderIds.ts",
      "src/adapters/orderHttp.ts",
    ],
  },
  {
    name: "Composition",
    files: ["src/composition/bootstrap.ts"],
  },
  {
    name: "Tests",
    files: ["tests/behavior.spec.ts"],
  },
];

export function ModulePage() {
  return (
    <Page folio="05" kicker="Livrable 05" title="Module" lede={ledes.module}>
      <div className="tree">
        {groups.map((group) => (
          <section key={group.name}>
            <h2>{group.name}</h2>
            <ul>
              {group.files.map((file) => (
                <li key={file}>
                  <code>{file}</code>
                  <Slot>{moduleFiles[file] ?? "One-line responsibility — replace."}</Slot>
                </li>
              ))}
            </ul>
          </section>
        ))}
      </div>
    </Page>
  );
}