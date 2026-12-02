// Public summaries drawn from the portfolio case studies and project archive.
export const systems = [
  {
    slug: "mb-way-bizum",
    operation: "Completing a Bizum setup requirement",
    stages: ["Setup checklist", "Shared merchant settings", "Method eligibility", "Merchant readiness"],
    walkthrough: [
      "A merchant opens Bizum setup and uses the checklist to find a missing requirement.",
      "They enter and save the requested information in existing merchant settings.",
      "Eligibility is reevaluated so the merchant can see whether they’re ready or still have a step to complete."
    ],
    decision:
      "Use the merchant setup experience already in place and add the eligibility requirements specific to Bizum. Merchants can use a familiar settings flow, and future payment methods have a pattern to build on.",
    contribution:
      "I implemented eligibility changes for local payments, integrated Bizum requirements into merchant setup, and tested whether merchants could find the required information and see the result after saving.",
    outcome:
      "The team introduced MB WAY in Portugal and Bizum in Spain through Shopify Payments. Enhanced Bizum onboarding was still in progress during my work.",
    takeaway:
      "Shared setup makes each new payment method easier to add. It works for merchants only when a method-specific requirement is easy to find and its status is easy to understand."
  },
  {
    slug: "hold-for-review",
    operation: "Reviewing and releasing a flagged order",
    stages: ["Merchant review decision", "Order hold and release", "Payment authorization and capture", "Fulfillment"],
    walkthrough: [
      "An order meets a merchant’s review rule, and the merchant sees that the order is held.",
      "The merchant reviews the order and releases the hold when ready to proceed.",
      "Payment handling respects what the method supports and the payment’s current state. The hold no longer blocks fulfillment."
    ],
    decision:
      "Reuse established payment flows and keep the new logic focused on applying and releasing the hold. Payment methods differ in how they capture funds, so the workflow needed to respect the payment’s existing state.",
    contribution:
      "I championed the workflow, integrated review decisions into payment and order handling, and implemented parts of hold and release. I also contributed to merchant visibility and live testing.",
    outcome:
      "The team implemented the workflow and validated it end to end in live testing, including payment and fulfillment behavior after release.",
    takeaway:
      "An order hold and a payment state answer different questions. Keeping them distinct makes it possible to pause fulfillment while respecting how a payment was already handled."
  },
  {
    slug: "payment-methods-rollout-refund-api-ppp",
    operation: "Requesting a third-party payment refund",
    stages: ["Refund request", "Common Payments API entry point", "Provider processing", "Error handling and retries"],
    walkthrough: [
      "A merchant requests a refund for a previous payment.",
      "The common Payments API path handles the request for a supported third-party provider.",
      "The provider handles the refund, and the shared workflow gives callers consistent error and retry behavior."
    ],
    decision:
      "Bring the separate refund paths behind one Payments API entry point and roll out in stages. The common path made shared behavior easier to maintain and gave the team room to validate the migration.",
    contribution:
      "I built the foundations for the unified path, added monitoring and safeguards for refund health, and led the staged rollout to third-party payment providers.",
    outcome:
      "The rollout reached full traffic for the migrated path, with consistent retry behavior across providers.",
    takeaway:
      "A common workflow reduces the number of paths callers have to understand. Provider behavior still matters, especially when deciding what a response means and when a retry is appropriate."
  },
  {
    slug: "shopify-payments-card-present-gateway",
    operation: "Processing an in-person card payment",
    stages: ["In-person checkout", "Payment creation and continuation", "Provider request client", "Payment result mapping"],
    walkthrough: [
      "A cashier starts an in-person card payment through checkout.",
      "The sale can continue when further action is needed. Provider-specific requests stay within the provider client.",
      "Result mapping gives the checkout workflow a consistent way to interpret the provider outcome."
    ],
    decision:
      "Give payment creation, continuation, and result mapping clearer boundaries. Put provider request handling in dedicated clients so the gateway can support different providers through a shared orchestration flow.",
    contribution:
      "I contributed to the orchestration refactor, simplified provider requests and result handling, and added routing controls and rollout safeguards.",
    outcome:
      "The work helped build a provider-agnostic foundation and prepare the gateway for its initial merchant rollout.",
    takeaway:
      "Checkout needs a clear next step even when a provider needs the payment to continue. Dedicated clients keep provider differences from complicating the shared sales workflow."
  }
];
