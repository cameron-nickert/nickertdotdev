export const interviewReflections = {
  "mb-way-bizum": {
    model: "The business or representative record holds the identifier. The checklist clears the Bizum task once the background assessment sees that value, and provider activation can still be pending.",
    alternative: "A dedicated Bizum form could make the identifier easier to find. We reused Business Details so merchants could maintain that information in one place.",
    learned: "In testing, I could save the identifier and still be asked for it. To explain that to a merchant, I had to trace which version of the record Payments had assessed.",
    improve: "I’d show “Checking your saved details” while reassessment is pending, then test whether merchants can tell when they need to act again."
  },
  "hold-for-review": {
    model: "One order can have several fulfillment holds. After the last review hold clears, automatic capture is limited by both the unpaid balance and the remaining usable authorization.",
    alternative: "Capturing as each fulfillment clears could collect some funds sooner. It would also require allocating the order’s payment across fulfillments and accounting for manual captures between releases.",
    learned: "The expired-authorization test gave me a concrete example of a released order that was still unpaid. A merchant needs to see both outcomes to decide what to do next.",
    improve: "I’d test two releases arriving together while the merchant captures part of the balance, then verify the order total and the amount sent to the provider."
  },
  "payment-methods-rollout-refund-api-ppp": {
    model: "A charge can have several partial refunds. Each refund keeps its own ID through delivery retries, and pending refunds count against the balance available for the next request.",
    alternative: "Reading the current rollout flag on every callback would let both handlers use one routing rule, but a rollback could switch handlers halfway through a refund. We kept each refund on its original handler.",
    learned: "The app could complete a refund before its HTTP acknowledgment arrived. I learned to check what the order still owed for that transaction before posting a balance adjustment.",
    improve: "I’d combine a rollout reversal, a delayed acknowledgment and an early success callback in one regression test, then verify the refund produces one order adjustment."
  },
  "shopify-payments-card-present-gateway": {
    model: "The charge holds the selected processor and the outstanding PIN challenge. Continuation resolves that challenge on the same charge, even if the processor returns a new reference.",
    alternative: "Creating a charge for each processor reference would make individual exchanges easier to look up. It would also leave checkout to reconcile several charge records for one sale.",
    learned: "A PIN prompt is a payment state the cashier can act on. Giving the register that explicit result let me test what the buyer saw between authorization and completion.",
    improve: "I’d simulate a lost reply after PIN entry and check that reopening the sale shows the recorded outcome without sending a second authorization."
  }
};
