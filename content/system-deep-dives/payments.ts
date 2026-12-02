import type { SystemDeepDive } from "./types";

export const paymentDeepDives: SystemDeepDive[] = [
  {
    slug: "payment-methods-rollout-refund-api-ppp",
    focus: "Give callers a consistent refund workflow while preserving the provider’s role in moving money.",
    constraint:
      "Refund handling was spread across legacy paths and provider-specific logic. A shared Payments API path needed to preserve behavior for existing callers and third-party providers while making failures and retries easier to reason about.",
    components: [
      {
        name: "Order workflow",
        responsibility: "Starts the refund for a previous payment and communicates the result to the merchant.",
        state: "The original payment context and the refund status visible to the merchant."
      },
      {
        name: "Shared refund processing",
        responsibility: "Coordinates the request through the common Payments API entry point.",
        state: "The refund’s progress through the shared workflow."
      },
      {
        name: "Provider integration",
        responsibility: "Connects the shared workflow to the provider that handles the refund.",
        state: "The provider’s acceptance and financial outcome for the refund."
      },
      {
        name: "Operational monitoring",
        responsibility: "Makes abnormal failures and retry behavior visible during rollout and operation.",
        state: "Health signals for the refund flow."
      }
    ],
    interfaces: [
      { name: "Order workflow → Refund API", exchange: "A caller requests a refund against an earlier payment and needs a consistent view of progress across supported integrations." },
      { name: "Refund workflow ↔ provider", exchange: "The provider receives the refund request and reports its outcome. Request acceptance and the outcome of moving money convey separate facts." },
      { name: "Refund workflow → caller", exchange: "Common error and retry behavior gives callers a consistent way to react while preserving provider differences that affect the result." }
    ],
    operation: {
      title: "Requesting a refund for a third-party payment",
      steps: [
        { label: "Request", detail: "A merchant starts a refund on a previous payment." },
        { label: "Coordinate", detail: "The common Payments API path handles the request for the supported third-party integration." },
        { label: "Process", detail: "The provider handles the refund and reports its outcome through the integration." },
        { label: "Report", detail: "The shared workflow gives callers consistent error and retry behavior. A caller needs to distinguish request acceptance from a completed refund." }
      ]
    },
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
            narration: "The merchant asks to return money against a payment already associated with the order."
          },
          {
            from: "Order tools", to: "Refund API", label: "Start the refund operation", kind: "request",
            narration: "The order workflow starts the refund through one entry point shared by supported integrations."
          },
          {
            from: "Refund API", to: "Provider", label: "Send the refund request", kind: "request",
            narration: "The shared workflow hands the request to the provider responsible for moving the money."
          },
          {
            from: "Provider", to: "Refund API", label: "Acknowledge receipt of request", kind: "response",
            narration: "The provider confirms receipt, leaving the refund’s financial outcome unconfirmed."
          },
          {
            from: "Provider", to: "Refund API", label: "Report the financial outcome", kind: "event",
            narration: "The provider reports the financial result, which establishes whether the refund completed."
          },
          {
            from: "Refund API", to: "Order tools", label: "Update merchant-visible refund status", kind: "event",
            narration: "The order workflow can show the merchant a status based on the reported outcome."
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
    ownership: [
      "I built foundations for the common refund flow and helped bring third-party refunds into it.",
      "I added operational monitoring and safeguards for refund health, including behavior during retries.",
      "I led the staged rollout. The wider team delivered provider parity and the migrated path."
    ],
    decisions: [
      {
        title: "Give callers one entry point",
        choice: "We brought separate refund paths behind one Payments API entry point. Common error and retry behavior could then evolve together.",
        tradeoff: "Keeping the old paths separate would have limited initial migration work, but it would have kept callers and operators dealing with multiple flows. A shared path still has to accommodate meaningful provider differences."
      },
      {
        title: "Validate the migration in stages",
        choice: "We moved traffic in stages and added monitoring and safeguards to check the shared path against existing behavior.",
        tradeoff: "Moving everything together would have shortened the transition while exposing more merchants to a regression at once. Staging gave us room to validate parity, with extra coordination while both paths remained in use."
      }
    ],
    edgeCases: [
      {
        title: "Errors across providers",
        response: "The shared path provides consistent error and retry behavior across providers. That consistency is most useful when the workflow can distinguish a retryable failure from a final result."
      },
      {
        title: "A request with an unknown outcome",
        response: "In a timeout scenario, the caller can be unsure whether the provider acted. Before retrying, determine what identifies the original operation and what the provider guarantees for a repeat. If those guarantees are unclear, resolve the existing operation before starting another."
      }
    ],
    validation:
      "The phased rollout allowed the team to check parity for errors and retries and observe refund health as traffic moved to the shared path.",
    outcome:
      "The migrated third-party refund path reached full traffic. The common flow improved operational visibility and established patterns applicable to other payment actions.",
    scale: {
      implemented:
        "I added monitoring and safeguards for peak traffic and led the phased migration. The project used Ruby on Rails and MySQL in its stack, with Kafka and Grafana. Shopify’s public payments-app contract supports idempotent requests and describes when integration partners should retry.",
      considerations: [
        {
          name: "Caching provider capabilities",
          detail: "Cache infrequently changing capability data if lookups become costly. Read the current refund outcome from an authoritative source so a stale cache cannot tell a merchant that money has moved."
        },
        {
          name: "Load balancing across API instances",
          detail: "Spread traffic across stateless request handlers. Keep operation identity and progress in durable storage so the same refund can be recognized when a later request reaches a different instance."
        },
        {
          name: "Asynchronous work under peak load",
          detail: "Isolate deferrable work from request handling. Bound the work sent to a slow provider and track time spent unresolved, since accepting a request and completing a refund are separate events."
        },
        {
          name: "Sizing and monitoring",
          detail: "Estimate new refunds, provider callbacks, and repeated attempts separately. Measure the age of outstanding refunds and the final result rate alongside API latency."
        }
      ]
    },
    reach: {
      indicators: [
        {
          value: "100%",
          label: "Eligible migration traffic",
          context: "Full traffic for the third-party refund path included in this migration."
        },
        {
          value: "Consistent retries",
          label: "Provider parity",
          context: "Callers using the migrated integrations received common retry and error behavior."
        },
        {
          value: "Dashboards and alerts",
          label: "Refund health",
          context: "Operators gained visibility into failures on the refund path during rollout and operation."
        }
      ],
      audience: "Merchants use the existing refund workflow with consistent error and retry behavior across the migrated providers. Operators can monitor refund health in the common flow.",
      evidence: "The rollout percentage measures coverage of the eligible migration traffic. Merchant counts, refund volumes, and dollar amounts are outside the published scope."
    },
    lesson:
      "For another migration, I would write down what the caller knows at each step and which boundary can establish the final financial outcome. Those answers should drive both retry tests and rollout checks.",
    discussion: [
      {
        question: "What belongs in the shared workflow, and what should stay provider-specific?",
        cue: "Start with behavior every caller needs to understand, such as errors and retries. Let the integration preserve provider-specific differences that affect the outcome."
      },
      {
        question: "How would you tell whether a migration is ready for more traffic?",
        cue: "Agree on parity expectations up front, including failure handling. Compare visible outcomes and abnormal failures with the existing path before increasing exposure."
      },
      {
        question: "How would you work with the team that owns the merchant’s order view?",
        cue: "Agree on which status the order view can show at each point, including uncertainty. Test the same refund from the provider result through to what the merchant sees."
      }
    ]
  },
  {
    slug: "shopify-payments-card-present-gateway",
    focus: "Let checkout continue one in-person payment even when a processor needs another step.",
    constraint:
      "A cashier needs to know whether the sale can proceed, requires another customer action, or has failed. The gateway needed a reusable approach across providers while preserving the existing checkout experience and its expectations for results.",
    components: [
      {
        name: "In-person checkout",
        responsibility: "Starts the sale, receives the next action or result, and communicates it to retail staff.",
        state: "The active checkout experience."
      },
      {
        name: "Payment orchestration",
        responsibility: "Coordinates creation and continuation and passes work to the selected provider integration.",
        state: "The stage of the payment and whether it needs further action."
      },
      {
        name: "Provider request client",
        responsibility: "Handles the request details that vary across providers.",
        state: "The provider-specific request and returned response."
      },
      {
        name: "Result mapping",
        responsibility: "Translates the provider response into a consistent form checkout can interpret.",
        state: "The next action or payment result presented to checkout."
      }
    ],
    interfaces: [
      { name: "Checkout → gateway", exchange: "Checkout starts a sale or continues one already in progress. Either action can return an outcome or another step for the cashier or shopper." },
      { name: "Orchestration ↔ provider client", exchange: "Orchestration decides which stage of a sale to execute. The client translates that operation into a provider request and returns the response." },
      { name: "Result mapping → checkout", exchange: "The mapper converts provider responses into a shared set of outcomes and next actions that checkout can interpret." }
    ],
    operation: {
      title: "Processing an in-person card payment that needs another step",
      steps: [
        { label: "Start the sale", detail: "A cashier initiates an in-person card payment through checkout." },
        { label: "Send the request", detail: "Payment creation and the provider request client handle the initial operation." },
        { label: "Continue the payment", detail: "If the provider requires further action, checkout can continue the same sale through the continuation workflow." },
        { label: "Map the result", detail: "Result mapping gives checkout a consistent way to understand the provider outcome." }
      ]
    },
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
            narration: "The cashier begins taking a card payment for the sale at the register."
          },
          {
            from: "Checkout", to: "Gateway", label: "Start an in-person payment", kind: "request",
            narration: "Checkout asks the gateway to begin processing the card payment for the current sale."
          },
          {
            from: "Gateway", to: "Processor", label: "Initiate payment via provider client", kind: "request",
            narration: "The gateway uses the dedicated provider client to send the initial request in the format the processor expects."
          },
          {
            from: "Processor", to: "Gateway", label: "Report additional action required", kind: "response",
            narration: "The processor signals that the current payment needs another action before it can finish."
          },
          {
            from: "Gateway", to: "Checkout", label: "Show the next action", kind: "response",
            narration: "The gateway translates the processor’s response into a next action checkout can present."
          },
          {
            from: "Checkout", to: "Gateway", label: "Continue the existing payment", kind: "request",
            narration: "Checkout asks the gateway to advance the same payment after the required action."
          },
          {
            from: "Gateway", to: "Processor", label: "Continue via provider client", kind: "request",
            narration: "The provider client sends the continuation request for the existing payment to the processor."
          },
          {
            from: "Processor", to: "Gateway", label: "Return the payment outcome", kind: "response",
            narration: "In this example, the processor returns a payment outcome after the continuation step."
          },
          {
            from: "Gateway", to: "Checkout", label: "Return the mapped result", kind: "response",
            narration: "The gateway translates the outcome into a consistent result the checkout interface can interpret."
          },
          {
            from: "Checkout", to: "Cashier", label: "Display the sale result", kind: "response",
            narration: "Checkout shows the cashier the result so they can tell whether the sale can proceed."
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
    ownership: [
      "I contributed to separating payment creation, continuation, and result mapping into clearer workflows.",
      "I refactored provider request handling into dedicated clients and simplified request construction and result handling.",
      "I added routing controls and rollout safeguards and contributed operational guidance. The team shared responsibility for feature parity and launch readiness."
    ],
    decisions: [
      {
        title: "Separate creation, continuation, and mapping",
        choice: "We gave the initial action, any continuation, and checkout-facing results distinct responsibilities.",
        tradeoff: "A single path would have fewer boundaries to navigate at first. Splitting those responsibilities makes each stage easier to reason about, but the stages still need to agree on what makes a continuation valid and what checkout can show."
      },
      {
        title: "Keep provider request details in dedicated clients",
        choice: "We moved provider-specific request behavior into clients while retaining shared payment orchestration and result mapping.",
        tradeoff: "Handling provider differences directly in orchestration may be simpler for the first integration. Dedicated clients add an interface to maintain, but they keep each new provider’s request details out of the common checkout path."
      }
    ],
    edgeCases: [
      {
        title: "The provider requests additional action",
        response: "Creation and continuation serve separate purposes. When a payment has more work to do, checkout needs a next action that keeps the current sale in view."
      },
      {
        title: "Checkout loses the reply",
        response: "In a lost-response scenario, checkout can be unsure about a sale even if the processor acted. Establish what is known about the existing attempt before retrying or changing providers. Routing by itself does not resolve an unknown financial outcome."
      }
    ],
    validation:
      "I contributed to feature parity and production readiness for the initial merchant rollout. The work included provider-routing controls, rollout safeguards, and guidance for incident response.",
    outcome:
      "The work helped establish a provider-agnostic foundation for in-person payments and prepare the gateway for its initial merchant rollout.",
    scale: {
      implemented:
        "I separated the Rails gateway workflows and moved provider requests into dedicated clients. I also added provider selection and rollout controls. The team worked on checkout parity and readiness for an initial merchant rollout.",
      considerations: [
        {
          name: "Caching provider configuration",
          detail: "Cache stable capability data when it helps checkout respond faster. Keep the active sale state authoritative so checkout can show the current outcome or next action."
        },
        {
          name: "Load balancing gateway instances",
          detail: "Use stateless handlers with durable sale state so another instance can continue the current attempt. Provider selection is a separate decision about where that payment is processed."
        },
        {
          name: "Asynchronous work and backpressure",
          detail: "Keep the checkout response focused on what the cashier can do now. Defer background work where possible and limit outstanding work per provider so one slow dependency does not stall unrelated sales."
        },
        {
          name: "Sizing and monitoring",
          detail: "Estimate peak checkout starts and additional calls per continued sale. Measure time to the cashier’s next action separately from provider response time and track how long in-progress payments stay unresolved."
        }
      ]
    },
    reach: {
      indicators: [
        {
          value: "Start and continue",
          label: "In-person checkout workflow",
          context: "The gateway work covered starting an in-person card payment and continuing that sale when checkout needed another step."
        },
        {
          value: "Initial rollout preparation",
          label: "Merchant readiness",
          context: "Feature parity work and rollout safeguards targeted the first merchant rollout and the checkout behaviors retail staff depend on."
        }
      ],
      audience: "Retail staff can act on a consistent checkout result, and a shopper can complete the next step on the same sale when a provider requires it.",
      evidence: "These indicators cover the gateway’s checkout capabilities and initial rollout preparation. Merchant adoption, payment volume, and measured checkout improvements are outside the published scope."
    },
    lesson:
      "I would make checkout’s next-action contract a parity check for every provider. A backend change is only useful at a busy register if staff can tell what to do next.",
    discussion: [
      {
        question: "Why separate starting a payment from continuing it?",
        cue: "Starting sets the sale in motion. Continuing advances the existing sale when it needs more work. Common result mapping keeps checkout informed across both stages."
      },
      {
        question: "When is it safe to send work to a different provider?",
        cue: "Separate routing a new sale from recovering a sale already in progress. If its outcome may be unknown, establish what happened before changing where money movement is attempted."
      },
      {
        question: "How would you check feature parity with a retail team?",
        cue: "Agree on checkout behaviors the team can observe, including prompts, approval, failure, and uncertainty. Check how the provider result translates into the next action for retail staff."
      }
    ]
  }
];
