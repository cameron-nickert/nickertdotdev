import type { ImplementationMap } from "./types";

export const paymentImplementations = {
  "payment-methods-rollout-refund-api-ppp": {
    boundaries: [
      {
        stage: 0,
        title: "Check the balance",
        detail: "A merchant can issue several partial refunds on one charge. The order workflow accounts for amounts already paid back and amounts still pending before accepting another refund."
      },
      {
        stage: 1,
        title: "Record the refund",
        detail: "I added a durable refund record linked to the original charge. If the app failed to acknowledge the request, the retry job reopened that record and reused its provider-facing identity.",
        technology: "Ruby on Rails · Active Record"
      },
      {
        stage: 2,
        title: "Apply the app result",
        detail: "An HTTP acknowledgment can leave the refund pending. The payments app can also report success or rejection through GraphQL before the original HTTP call returns. Both refer to the same refund.",
        technology: "HTTP · GraphQL"
      },
      {
        stage: 3,
        title: "Adjust the order",
        detail: "Payment success can arrive while the order is still calculating its balance. Order accounting checks what is still owed for that transaction before posting an adjustment."
      }
    ],
    decisions: [
      {
        title: "Keep in-flight refunds on their original path",
        detail: "I changed callback routing and retries so a rollout change affected new refunds. Supporting both paths during migration let a refund finish with the handler that started it, even after a rollback."
      },
      {
        title: "Make completion depend on the adjustment owed",
        detail: "A fast callback could let the order workflow and a background job both count the same refund. I scoped the completion check to the migrated transaction. This kept payment processing coupled to order accounting, but made the result independent of callback timing."
      }
    ],
    platformScope: "Rails jobs retry eligible refunds and complete outstanding order adjustments. Kafka is part of the surrounding order-update infrastructure.",
    limits: "The migration covered eligible third-party refunds. Retries reuse an individual refund’s identity. A fresh submission can represent another legitimate partial refund. The project materials establish relational storage. The database engine and physical shard layout remain unverified."
  },
  "shopify-payments-card-present-gateway": {
    boundaries: [
      {
        stage: 0,
        title: "Keep the sale open",
        detail: "Checkout gives POS a reference for the payment. The reader handles the physical card interaction, and the cashier can keep the sale open if the buyer needs to enter a PIN.",
        technology: "Shopify POS · EMV"
      },
      {
        stage: 1,
        title: "Remember the route",
        detail: "The gateway starts the payment through the shared payments platform. The platform records the selected processor on the charge. Continuation checks the outstanding buyer action and uses that same route.",
        technology: "Ruby on Rails · relational storage"
      },
      {
        stage: 2,
        title: "Map the next action",
        detail: "I separated the provider request clients from the shared result mapper. When a processor requests a PIN, the platform records the challenge and the mapper gives POS an action it can show."
      },
      {
        stage: 3,
        title: "Return the result",
        detail: "The gateway returns the recorded payment outcome to POS over HTTP. Checkout follows payment state separately and can finish creating the order in a background job.",
        technology: "HTTP · JSON"
      }
    ],
    decisions: [
      {
        title: "Continue one charge across buyer interactions",
        detail: "The team kept a single charge even when a processor issued a new reference after PIN entry. Checkout could correlate one sale to one payment, while tracing each processor exchange required its own reference."
      },
      {
        title: "Separate starting a payment from continuing it",
        detail: "I split those workflows and gave them a common result mapper. Each path needed its own tests, but both could tell the register what to do through the same contract. Replaying a start during a PIN prompt could return the recorded prompt without another authorization."
      }
    ],
    platformScope: "The charge and its outcome live in relational storage. Checkout can finish the order asynchronously after the gateway returns its result.",
    limits: "A register timeout leaves the processor’s outcome uncertain. Replaying a recorded result can recover the cashier’s next step. Verifying a missing outcome requires processor evidence. The public account does not establish database engine, shard placement, or fleet topology."
  }
} satisfies Record<string, ImplementationMap>;
