import type { SystemDeepDive } from "./types";

export const paymentDeepDives: SystemDeepDive[] = [
  {
    slug: "payment-methods-rollout-refund-api-ppp",
    focus: "Third-party refunds ran through separate provider paths, leaving callers with inconsistent errors and retries.",
    contribution: "I built the shared refund foundation, added retry monitoring, and led the phased migration.",
    outcome: {
      headline: "Migrated 100% of eligible third-party refund traffic",
      detail: "Merchants kept their existing refund workflow and got consistent error and retry behavior across migrated providers."
    },
    operation: "Refunding a third-party payment",
    diagrams: {
      architecture: {
        hub: "Shared refund flow",
        description: "Coordinates a refund against an earlier payment through the common Payments API path.",
        branches: [
          { node: "Order tools", relation: "Request a refund and show its status", direction: "both" },
          { node: "Provider integration", relation: "Exchange the refund request and its outcome", direction: "both" },
          { node: "Operational monitoring", relation: "Observe refund health during migration", direction: "out" }
        ],
        caption: "Conceptual responsibilities. The shared flow coordinates the request, and the provider handles the movement of money."
      },
      sequence: {
        actors: ["Merchant", "Order tools", "Refund API", "Provider"],
        messages: [
          {
            from: "Merchant", to: "Order tools", label: "Request an order refund", kind: "request",
            narration: "The refund starts against the original payment."
          },
          {
            from: "Order tools", to: "Refund API", label: "Start the refund operation", kind: "request",
            narration: "The order workflow calls the shared Payments API entry point."
          },
          {
            from: "Refund API", to: "Provider", label: "Send the refund request", kind: "request",
            narration: "The provider receives the request and handles the movement of money."
          },
          {
            from: "Provider", to: "Refund API", label: "Acknowledge receipt of request", kind: "response",
            narration: "Acknowledgment confirms receipt. The financial outcome is still unconfirmed."
          },
          {
            from: "Provider", to: "Refund API", label: "Report the financial outcome", kind: "event",
            narration: "The eventual provider result establishes whether the refund completed."
          },
          {
            from: "Refund API", to: "Order tools", label: "Update merchant-visible refund status", kind: "event",
            narration: "Order tools display the status the provider result supports."
          }
        ],
        caption: "Illustrative exchange. Request acknowledgment establishes receipt. The financial outcome determines which final status the merchant can see."
      },
      failure: {
        title: "Refund outcome after a timeout",
        trigger: "A provider reply is missing after a refund request.",
        branches: [
          { condition: "Provider outcome confirmed", result: "Reflect the confirmed outcome on the existing refund." },
          { condition: "Provider outcome still uncertain", result: "Keep the refund unresolved while establishing what happened." }
        ],
        caption: "Design scenario. A timeout conveys uncertainty about the exchange and leaves the movement of money unknown."
      }
    },
    decision: {
      title: "Use one refund entry point",
      detail: "We moved errors and retries into a shared Payments API flow and kept responsibility for money movement with each provider.",
      tradeoff: "The shared contract still had to preserve provider differences that affected the refund outcome."
    },
    exception: {
      step: 4,
      title: "The provider reply times out",
      detail: "Check the original refund’s identity and the provider’s idempotency guarantees before retrying. If the result remains uncertain, resolve the existing attempt before starting another."
    }
  },
  {
    slug: "shopify-payments-card-present-gateway",
    focus: "At checkout, a cashier needs a clear next action when an in-person card payment pauses mid-sale.",
    contribution: "I separated payment start, continuation, and result mapping, refactored provider clients, and added rollout safeguards.",
    outcome: {
      headline: "Prepared for the initial merchant rollout",
      detail: "The provider-agnostic flow let checkout continue the same sale when a processor required another action."
    },
    operation: "Continuing an in-person card payment",
    diagrams: {
      architecture: {
        hub: "Payment orchestration",
        description: "Coordinates the start and continuation of an in-person payment.",
        branches: [
          { node: "In-person checkout", relation: "Start or continue the current sale", direction: "in" },
          { node: "Provider clients", relation: "Exchange processor requests and responses", direction: "both" },
          { node: "Result mapping", relation: "Translate responses into checkout actions and outcomes", direction: "out" }
        ],
        caption: "Conceptual responsibilities. Checkout can understand what to do next through a shared result even when provider exchanges differ."
      },
      sequence: {
        actors: ["Cashier", "Checkout", "Gateway", "Processor"],
        messages: [
          {
            from: "Cashier", to: "Checkout", label: "Start the sale", kind: "request",
            narration: "The cashier starts a card payment at the register."
          },
          {
            from: "Checkout", to: "Gateway", label: "Start an in-person payment", kind: "request",
            narration: "Checkout asks the gateway to start the payment for this sale."
          },
          {
            from: "Gateway", to: "Processor", label: "Initiate payment via provider client", kind: "request",
            narration: "The dedicated client sends the request in the processor’s format."
          },
          {
            from: "Processor", to: "Gateway", label: "Report additional action required", kind: "response",
            narration: "This payment needs another action before it can finish."
          },
          {
            from: "Gateway", to: "Checkout", label: "Show the next action", kind: "response",
            narration: "The gateway maps the processor response to a prompt checkout can show."
          },
          {
            from: "Checkout", to: "Gateway", label: "Continue the existing payment", kind: "request",
            narration: "After the requested action, checkout sends the existing payment for continuation."
          },
          {
            from: "Gateway", to: "Processor", label: "Continue via provider client", kind: "request",
            narration: "The provider client advances the same payment with its processor."
          },
          {
            from: "Processor", to: "Gateway", label: "Return the payment outcome", kind: "response",
            narration: "The processor returns the result after continuation."
          },
          {
            from: "Gateway", to: "Checkout", label: "Return the mapped result", kind: "response",
            narration: "The gateway maps the processor outcome to a consistent checkout result."
          },
          {
            from: "Checkout", to: "Cashier", label: "Display the sale result", kind: "response",
            narration: "Checkout shows whether the cashier can complete the sale."
          }
        ],
        caption: "Illustrative sequence for a sale that needs an additional action. The same sale stays in progress through continuation. Checkout displays the mapped result."
      },
      failure: {
        title: "Checkout loses the payment reply",
        trigger: "The register is waiting for a reply about the current sale.",
        branches: [
          { condition: "Current sale state confirmed", result: "Show the known outcome or prompt for the required action." },
          { condition: "Current sale state still uncertain", result: "Keep attention on the current sale while confirming the status before another charge is attempted." }
        ],
        caption: "Design scenario. A missing reply is a transport problem and leaves the payment state uncertain, even if the processor acted."
      }
    },
    decision: {
      title: "Keep provider requests in dedicated clients",
      detail: "The gateway owns the payment stage and result mapping. Each client translates requests for its processor.",
      tradeoff: "Each client adds an interface to maintain. Checkout gets one contract for next actions and final results."
    },
    exception: {
      step: 9,
      title: "Checkout loses the gateway reply",
      detail: "Establish the state of the active payment before retrying or routing elsewhere. A missing reply leaves the financial outcome uncertain."
    }
  }
];
