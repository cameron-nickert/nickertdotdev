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
