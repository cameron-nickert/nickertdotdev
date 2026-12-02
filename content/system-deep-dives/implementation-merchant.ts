import type { ImplementationMap } from "./types";

export const merchantImplementations = {
  "mb-way-bizum": {
    boundaries: [
      {
        stage: 0,
        title: "Open setup",
        detail: "The checklist reads setup status through GraphQL and directs the merchant to the missing information.",
        technology: "React · TypeScript · GraphQL"
      },
      {
        stage: 1,
        title: "Save business data",
        detail: "The shared settings form confirms the save. Eligibility may still be pending after the requirement is submitted.",
        technology: "Relational storage"
      },
      {
        stage: 2,
        title: "Refresh eligibility",
        detail: "An asynchronous assessment checks the updated information against the provider’s requirements.",
        technology: "Ruby · background processing"
      },
      {
        stage: 3,
        title: "Resume setup",
        detail: "The checklist reflects the new result when it arrives. Provider activation remains a separate milestone."
      }
    ],
    decisions: [
      {
        title: "Recover a repeated setup request",
        detail: "The setup flow coordinated concurrent requests and checked for existing work on retries. This avoided duplicate tasks at the cost of making some requests wait."
      },
      {
        title: "Preserve existing merchant choices",
        detail: "I implemented first-time enablement for eligible merchants while preserving their existing choices. This kept the rollout separate from changes merchants had already made."
      }
    ],
    platformScope: "MB WAY used the existing merchant setup. Both methods used a separate checkout flow where a buyer enters a registered phone number and approves one purchase in an app.",
    limits: "The example covers setup and eligibility. Provider activation and the operational storage layout are outside the verified scope."
  },
  "hold-for-review": {
    boundaries: [
      {
        stage: 0,
        title: "Keep the rule result",
        detail: "Checkout can reuse cached rules. The saved review decision keeps later fulfillment work tied to the original match.",
        technology: "Rails · SQL"
      },
      {
        stage: 1,
        title: "Store the hold",
        detail: "SQL records the active fulfillment hold. A merchant can capture payment manually while fulfillment is still on hold.",
        technology: "SQL"
      },
      {
        stage: 2,
        title: "Find held orders",
        detail: "A search view helps merchants find held orders. Admin also shows the review history and the next action the merchant can take.",
        technology: "Search index · React admin"
      },
      {
        stage: 3,
        title: "Check the balance",
        detail: "After the last review hold clears, a background job checks what remains due and what the authorization can cover.",
        technology: "Rails background job"
      }
    ],
    decisions: [
      {
        title: "Prepare tax before the rule match",
        detail: "I moved tax calculation earlier for checkouts eligible for review so we could reuse ordinary capture after release. Some orders that never matched a review rule did that work earlier too."
      },
      {
        title: "Wait for the final review hold",
        detail: "I resumed collection at the order level. This avoided splitting a payment across fulfillments and accounted for intervening manual captures. An expired authorization could still leave a released order unpaid."
      }
    ],
    platformScope: "Cached rules and the search view speed up reads. The hold and payment records govern release and capture.",
    limits: "Testing covered the end-to-end workflow in live test mode. Broader adoption and the production deployment layout remain outside this account."
  }
} satisfies Record<string, ImplementationMap>;
