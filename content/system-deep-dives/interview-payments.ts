export const paymentCues = {
  "payment-methods-rollout-refund-api-ppp": {
    opening: "I led the migration from separate provider refund paths to one API. The tricky part was keeping a refund safe to retry even if we rolled back while it was in flight.",
    flow: [
      "Check the remaining refundable balance",
      "Save the refund against its original charge",
      "Send the refund ID to the payments app",
      "Apply the app’s outcome and adjust the order balance"
    ],
    decision: "We chose the handler when each refund started. That meant supporting two paths during rollout, but callbacks and retries still reached the right handler after a rollback.",
    ownership: "I built the durable refund record, changed callback and retry routing, added retry monitoring, and led the phased rollout.",
    impact: "By the end of rollout, 100% of eligible new third-party refunds used the shared path.",
    followUp: {
      question: "What if the provider processed the refund and its reply got lost?",
      answer: "I’d keep the original refund pending. The app reports the financial outcome separately through GraphQL. If its retry contract allows a resend, we reuse the saved refund ID."
    },
    limit: "The migration figure covers new, eligible third-party refunds. Refunds already in progress finished on their original path."
  },
  "shopify-payments-card-present-gateway": {
    opening: "I worked on what happens at the register when a processor asks for a PIN halfway through a sale. I split starting a payment from continuing it so the cashier could finish the same charge.",
    flow: [
      "Start the payment at the register",
      "Record the processor on the charge",
      "Save the PIN challenge and prompt the buyer",
      "Continue the charge with the same processor",
      "Return the outcome to the register"
    ],
    decision: "Start and continuation each needed their own tests. A shared result mapper let both tell the register what to show, even when processors returned different responses.",
    ownership: "I split the start and continuation workflows, separated provider clients from result mapping, and built the card-present refund path.",
    impact: "I tested what the register showed for pending payments, buyer actions, failures, and successes. An integration test also completed a purchase.",
    followUp: {
      question: "What if the register times out after the buyer enters their PIN?",
      answer: "I’d look up the original charge. If it has a recorded result, return it. If the outcome is still unknown, confirm it with the original processor before attempting another charge."
    },
    limit: "I can speak to rollout readiness and the tested purchase flow. I don’t have merchant adoption or transaction volume figures."
  }
};
