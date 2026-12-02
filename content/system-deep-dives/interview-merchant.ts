export const merchantCues = {
  "hold-for-review": {
    opening: "I championed Hold for Review so merchants could pause a flagged order and still collect payment automatically on routine orders. The tricky case was an order with two holds and one payment.",
    flow: [
      "Checkout saves the matching rule",
      "Fulfillment places a review hold",
      "The merchant reviews and releases each hold",
      "After the last release, a worker checks what it can capture"
    ],
    decision: "I resumed capture at the order level after the final review hold cleared. That let us reuse the existing payment flow and account for money the merchant had already captured manually.",
    ownership: "I connected the checkout decision to the hold and release workflow. I also moved tax calculation earlier so ordinary capture could run after release.",
    impact: "In live test mode, an order with two holds had one successful capture after the final release. We also validated partial manual capture, full manual capture, and authorization expiry.",
    followUp: {
      question: "What if the merchant collected the money during review?",
      answer: "The worker reloads the unpaid balance and usable authorization. A partial manual capture leaves only the remainder to collect. A full capture leaves zero. If authorization expired, the hold can clear while the order stays unpaid."
    },
    limit: "My evidence covers live test-mode orders. Merchant adoption and financial impact were unverified."
  },
  "mb-way-bizum": {
    opening: "I helped bring MB WAY and Bizum to Shopify Payments. For Bizum, I followed a merchant through setup to understand why the checklist could still ask for a business identifier they’d just saved.",
    flow: [
      "Bizum checklist identifies the missing detail",
      "Merchant saves it in Business Details",
      "A background check reassesses eligibility",
      "Clearing the requirement lets provider activation proceed"
    ],
    decision: "We reused the existing business form and checklist. That kept setup familiar, but in testing the field required for Bizum was easy to miss.",
    ownership: "I implemented first-time MB WAY enablement while preserving merchants’ existing choices. I set up checkout experiments for both methods and connected the Bizum checklist, form, and readiness check.",
    impact: "Our team rolled out MB WAY to eligible checkouts in Portugal and Bizum to eligible checkouts in Spain.",
    followUp: {
      question: "Why could the checklist still ask for a saved identifier?",
      answer: "The form confirmed the save before the background check saw the new value. I traced those steps in testing. In a later run the assessment picked up the identifier, the task cleared, and the provider accepted the request for processing."
    },
    limit: "The enhanced Bizum setup was in controlled testing. The last provider status I saw was pending."
  }
};
