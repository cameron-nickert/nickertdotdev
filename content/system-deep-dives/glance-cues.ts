export const glanceCues = {
  "mb-way-bizum": {
    say: "I helped roll out two local payment methods and traced why Bizum setup could ask for a detail merchants had saved.",
    flow: "Checklist → Business Details → background eligibility check → provider activation",
    mine: "MB WAY enablement and Bizum’s setup and readiness checks",
    choice: "Reuse setup and checklist → asynchronous status can lag after save",
    result: "Two checkout markets: MB WAY in Portugal, Bizum in Spain.",
    next: "Show reassessment in progress and test whether merchants know when to act"
  },
  "hold-for-review": {
    say: "I connected order review to payment capture so merchants could hold a flagged order without disrupting routine orders.",
    flow: "Rule match → fulfillment holds → final release → check balance and authorization → capture",
    mine: "Wired checkout decision through release and moved tax calculation earlier",
    choice: "Wait for the last hold, then reuse ordinary capture.",
    result: "Two holds → one capture after final release in live test mode",
    next: "Test concurrent releases and manual capture on the same order"
  },
  "payment-methods-rollout-refund-api-ppp": {
    say: "I led the refund migration. The hard case was a timeout after the provider had already moved the money.",
    flow: "Order → saved refund ID → provider. HTTP 201 = receipt. GraphQL = outcome.",
    mine: "Refund records, callback routing, retries, rollout",
    choice: "Run two handlers temporarily. In-flight refunds survive rollback.",
    result: "100% of new eligible third-party refunds migrated.",
    next: "Test callback-before-reply during rollback. Verify one balance adjustment."
  },
  "shopify-payments-card-present-gateway": {
    say: "I split starting and continuing an in-person payment so a PIN challenge could resume the same charge.",
    flow: "Register → charge with processor → PIN prompt → same charge and processor → mapped result",
    mine: "Split start and continue, separated processor clients from mapping, built refunds",
    choice: "Separate start and continuation with one shared result mapper",
    result: "Four register states tested. One completed integration purchase.",
    next: "Simulate a timeout after PIN and confirm the original charge before retrying"
  }
} as const;
