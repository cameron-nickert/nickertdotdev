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
    runtime: [
      {
        title: "Incoming traffic and rollout",
        detail: "The rollout selects the application handler for an eligible refund. The load balancer that delivered the request and its replica and shard placement are unverified.",
        status: "unverified"
      },
      {
        title: "Refund records and retries",
        detail: "Rails saves each refund against its charge in a relational database before sending it. After a missed acknowledgment, a retry job reads the record and resends the same refund ID.",
        status: "documented"
      },
      {
        title: "External payments app",
        detail: "Shopify sends the app an HTTP request. A 201 response acknowledges receipt. The app reports success or rejection through GraphQL, which can reach Shopify before the HTTP response.",
        status: "documented"
      },
      {
        title: "Order accounting",
        detail: "A background job reads the durable transaction to see which adjustment is still owed. The accounting update commits in SQL.",
        status: "documented"
      }
    ],
    platformScope: "Kafka is part of the surrounding order-update infrastructure. A Rails job handles the financial adjustment.",
    limits: "The refund service reads durable payment and order records to determine what is refundable. Project-specific cache placement, load-balancer configuration, replica counts and the physical database layout are unverified."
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
    runtime: [
      {
        title: "Gateway deployment",
        detail: "The gateway uses Rails for the POS request boundary. The feature-specific ingress, worker placement and replica count are unverified.",
        status: "documented"
      },
      {
        title: "Durable charge",
        detail: "Relational records store the selected processor, outstanding buyer action and payment outcome. After PIN entry, the gateway reloads that charge to continue the sale.",
        status: "documented"
      },
      {
        title: "Short-lived card session",
        detail: "The surrounding card-handling flow has short-lived session state. The relational charge carries the payment lifecycle across requests. The exact cache placement is outside this account.",
        status: "platform"
      },
      {
        title: "External processor",
        detail: "A provider client sends the authorization request. The processor can approve, decline or ask for another interaction. The gateway returns the next action to POS while checkout tracks order completion separately.",
        status: "documented"
      }
    ],
    platformScope: "The reader handles card entry, the processor decides authorization, and checkout tracks the order using the payment reference.",
    limits: "A register timeout can leave the processor’s decision unknown. If the charge has no recorded result, confirming an approval requires processor evidence. The database engine and physical shard placement are unverified."
  }
} satisfies Record<string, ImplementationMap>;
