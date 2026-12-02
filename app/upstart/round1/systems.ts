// Public summaries drawn from the portfolio case studies and project archive.
export const systems = [
  {
    slug: "mb-way-bizum",
    operation: "Completing a Bizum setup requirement",
    stages: ["Setup checklist", "Shared merchant settings", "Method eligibility", "Merchant readiness"],
    decision:
      "Use the merchant setup experience already in place and add the eligibility requirements specific to Bizum. Merchants can use a familiar settings flow, and future payment methods have a pattern to build on.",
    contribution:
      "I implemented eligibility changes for local payments, integrated Bizum requirements into merchant setup, and tested whether merchants could find the required information and see the result after saving.",
    outcome:
      "The team introduced MB WAY in Portugal and Bizum in Spain through Shopify Payments. Enhanced Bizum onboarding was still in progress during my work."
  },
  {
    slug: "hold-for-review",
    operation: "Reviewing and releasing a flagged order",
    stages: ["Merchant review decision", "Order hold and release", "Payment authorization and capture", "Fulfillment"],
    decision:
      "Reuse established payment flows and keep the new logic focused on applying and releasing the hold. Payment methods differ in how they capture funds, so the workflow needed to respect the payment’s existing state.",
    contribution:
      "I championed the workflow, integrated review decisions into payment and order handling, and implemented parts of hold and release. I also contributed to merchant visibility and live testing.",
    outcome:
      "The team implemented the workflow and validated it end to end in live testing, including payment and fulfillment behavior after release."
  },
  {
    slug: "payment-methods-rollout-refund-api-ppp",
    operation: "Requesting a third-party payment refund",
    stages: ["Refund request", "Common Payments API entry point", "Provider processing", "Error handling and retries"],
    decision:
      "Bring the separate refund paths behind one Payments API entry point and roll out in stages. The common path made shared behavior easier to maintain and gave the team room to validate the migration.",
    contribution:
      "I built the foundations for the unified path, added monitoring and safeguards for refund health, and led the staged rollout to third-party payment providers.",
    outcome:
      "The rollout reached full traffic for the migrated path, with consistent retry behavior across providers."
  },
  {
    slug: "shopify-payments-card-present-gateway",
    operation: "Processing an in-person card payment",
    stages: ["In-person checkout", "Payment creation and continuation", "Provider request client", "Payment result mapping"],
    decision:
      "Give payment creation, continuation, and result mapping clearer boundaries. Put provider request handling in dedicated clients so the gateway can support different providers through a shared orchestration flow.",
    contribution:
      "I contributed to the orchestration refactor, simplified provider requests and result handling, and added routing controls and rollout safeguards.",
    outcome:
      "The work helped build a provider-agnostic foundation and prepare the gateway for its initial merchant rollout."
  }
];
