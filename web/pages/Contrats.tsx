import { ledes } from "../placeholders";
import { Page } from "../ui";
import { Slot } from "../slot";

const contracts = [
  { name: "OrderRepository", methods: "get · save · list" },
  { name: "PaymentGateway", methods: "charge · refund" },
  { name: "OrderIds", methods: "next" },
];

const fields = ["Qui l'utilise", "Qui l'implémente", "Entrées", "Sorties", "Erreurs possibles"];

const fieldPlaceholders: Record<string, string[]> = {
  OrderRepository: [
    "CreateOrder, GetOrder, ListOrders, PayOrder, CancelOrder",
    "MemoryOrderRepository, PostgresOrderRepository, FailingOrderRepository",
    "orderId, Order aggregate, optional status filter",
    "Order | null, void, Order[]",
    "NotFound, PersistenceUnavailable, ConstraintViolation",
  ],
  PaymentGateway: [
    "PayOrder (and refund flows if implemented)",
    "FakePaymentGateway, StripePaymentGateway",
    "orderId, amountCents, idempotencyKey",
    "PaymentReceipt { providerRef }",
    "Declined, ProviderDown, DuplicateIgnored",
  ],
  OrderIds: [
    "CreateOrder",
    "SystemOrderIds",
    "—",
    "string order id",
    "Exhausted pool (if applicable)",
  ],
};

export function Contrats() {
  return (
    <Page folio="04" kicker="Livrable 04" title="Contrats" lede={ledes.contrats}>
      <div className="contracts">
        {contracts.map((contract) => (
          <section key={contract.name} aria-labelledby={contract.name}>
            <p className="node-tag">Contrat</p>
            <h2 id={contract.name}>{contract.name}</h2>
            <p className="methods">{contract.methods}</p>
            <dl>
              {fields.map((field, index) => (
                <div key={field}>
                  <dt>{field}</dt>
                  <dd>
                    <Slot>{fieldPlaceholders[contract.name][index]}</Slot>
                  </dd>
                </div>
              ))}
            </dl>
          </section>
        ))}
      </div>
    </Page>
  );
}