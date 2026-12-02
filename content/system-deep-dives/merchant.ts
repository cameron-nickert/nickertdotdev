import type { SystemDeepDive } from "./types";

export const merchantDeepDives: SystemDeepDive[] = [
  {
    slug: "mb-way-bizum",
    focus: "Merchants needed to complete Bizum-specific requirements in the Shopify Payments setup they already used.",
    contribution: "I implemented managed enablement for MB WAY and the checkout experiment setup for both methods. For Bizum, I connected the merchant checklist, business-information form and readiness check.",
    outcome: {
      headline: "2 payment methods reached 2 buyer markets",
      detail: "The team rolled out MB WAY to eligible checkouts in Portugal and Bizum to eligible checkouts in Spain. The enhanced Bizum merchant setup was still in controlled testing."
    },
    operation: "Completing a Bizum setup requirement",
    diagrams: {
      architecture: {
        hub: "Method eligibility",
        description: "Evaluates Bizum requirements with the business information available to the check.",
        branches: [
          { node: "Setup checklist", relation: "Receives the remaining setup requirements", direction: "out" },
          { node: "Merchant settings", relation: "Supplies saved business information", direction: "in" },
          { node: "Readiness display", relation: "Shows whether the merchant can proceed", direction: "out" }
        ],
        caption: "Conceptual view of Bizum setup responsibilities. The saved information and the result visible to the merchant can reflect different points in the workflow."
      },
      sequence: {
        actors: ["Merchant", "Setup checklist", "Merchant settings", "Eligibility check"],
        messages: [
          {
            from: "Merchant", to: "Setup checklist", label: "Open payment method setup", kind: "request",
            narration: "In Shopify Payments settings, the merchant selects Complete setup for Bizum to see which business details are missing."
          },
          {
            from: "Setup checklist", to: "Merchant", label: "Show the missing requirement", kind: "response",
            narration: "Selecting the identifier task opens Business Details for the relevant business or representative. Setup can reuse an existing request if the merchant returns."
          },
          {
            from: "Merchant", to: "Merchant settings", label: "Save requested business information", kind: "request",
            narration: "The merchant enters the requested identifier in the shared Business Details form and selects Save."
          },
          {
            from: "Merchant settings", to: "Merchant", label: "Confirm the information was saved", kind: "response",
            narration: "The form confirms that the identifier was saved. The merchant can still see Complete setup while Payments waits for a fresh assessment."
          },
          {
            from: "Merchant settings", to: "Eligibility check", label: "New information becomes available", kind: "event",
            narration: "A background assessment reads the new identifier. Once Payments sees it, eligibility can clear the corresponding setup requirement."
          },
          {
            from: "Eligibility check", to: "Setup checklist", label: "Reflect the latest readiness result", kind: "event",
            narration: "The task clears and the merchant’s existing setup request can proceed to provider activation. In the observed test, the provider accepted the request for processing. The last observed status was pending."
          }
        ],
        caption: "Intended setup sequence. The final two arrows show information becoming available and readiness changing at separate points in the workflow."
      },
      failure: {
        title: "When eligibility checks older information",
        trigger: "The merchant saves a required business detail.",
        branches: [
          { condition: "The check sees the latest save", result: "The result can reflect the new information, including any remaining requirements." },
          { condition: "The check still sees older information", result: "Setup may still look incomplete even though the merchant saved what was requested." }
        ],
        caption: "The stale result was observed in testing. An important design question is how to distinguish this wait from a requirement the merchant still needs to complete."
      }
    },
    decision: {
      title: "Reuse merchant settings",
      detail: "We added Bizum-specific requirements to an existing form and checklist.",
      tradeoff: "Merchants kept a familiar setup. Testing showed that a field required for Bizum was easy to miss in the shared form."
    },
    exception: {
      step: 5,
      title: "Eligibility reads older information",
      detail: "In testing, a readiness check could run before the latest save reached it. The checklist could still ask for information the merchant had already provided."
    }
  },
  {
    slug: "hold-for-review",
    focus: "Merchants needed to review flagged orders while routine orders kept their automatic payment capture.",
    contribution: "I championed the workflow and integrated merchant-defined review decisions into payment and order handling, including hold and release.",
    outcome: {
      headline: "4 examples from live test-mode validation",
      detail: "Recorded cases included partial manual capture, full manual capture, release of two review holds, and authorization expiry. The two-hold order had one successful capture after its final release."
    },
    operation: "Reviewing and releasing a flagged order",
    diagrams: {
      architecture: {
        hub: "Order review hold",
        description: "Records whether review is still blocking the order and gives the merchant a way to release it.",
        branches: [
          { node: "Merchant admin", relation: "Shows the hold and accepts release", direction: "both" },
          { node: "Payment handling", relation: "Considers the hold alongside payment state", direction: "out" },
          { node: "Fulfillment", relation: "Considers whether review still blocks shipping", direction: "out" }
        ],
        caption: "Conceptual responsibilities for an order selected for review. The hold, payment, and fulfillment states answer different questions."
      },
      sequence: {
        actors: ["Merchant admin", "Review hold", "Payment handling", "Fulfillment"],
        messages: [
          {
            from: "Review hold", to: "Merchant admin", label: "Show the held order", kind: "event",
            narration: "Payments saves the rule match with the payment. Fulfillment creates the review hold, the order becomes discoverable in the held-order list, and admin shows the reason in its history."
          },
          {
            from: "Merchant admin", to: "Review hold", label: "Request release after review", kind: "request",
            narration: "The merchant opens the held order, reviews the triggering rule, and selects Release hold on the fulfillment they want to clear."
          },
          {
            from: "Review hold", to: "Merchant admin", label: "Show hold as released", kind: "response",
            narration: "A successful release confirms that this fulfillment hold has cleared. Other review holds on the same order can still keep automatic capture on hold."
          },
          {
            from: "Review hold", to: "Payment handling", label: "Consider current payment state", kind: "event",
            narration: "A release queues a check for remaining review holds. After the final one clears, an eligible automatic-capture job checks how much is still unpaid and how much the authorization can cover."
          },
          {
            from: "Review hold", to: "Fulfillment", label: "Review no longer blocks fulfillment", kind: "event",
            narration: "Clearing the review hold removes that reason to wait, while other fulfillment requirements still apply."
          },
          {
            from: "Payment handling", to: "Merchant admin", label: "Show current payment status", kind: "event",
            narration: "Admin shows the recorded payment outcome. A capture can bring the balance to zero. If the authorization expired during review, the order can show released and unpaid."
          }
        ],
        caption: "Illustrative release sequence. Payment handling and fulfillment are separate concerns after release, and their relative ordering can vary."
      },
      failure: {
        title: "When a release is processed again",
        trigger: "Release-related work is retried after a payment may have advanced.",
        branches: [
          { condition: "Payment already reached an outcome", result: "Respect that outcome and avoid repeating work solely because release was retried." },
          { condition: "Payment still needs handling", result: "Use the current payment state and method capabilities to decide what can proceed." }
        ],
        caption: "A scenario for reasoning about retries. The merchant can see a released hold while the payment still has a separate status."
      }
    },
    decision: {
      title: "Reuse the existing payment lifecycle",
      detail: "We focused new logic on applying and releasing review holds and reused the existing payment flows.",
      tradeoff: "That reduced the number of recovery paths to maintain. The release flow depended on existing payment contracts and had to account for payment methods with different capture capabilities."
    },
    exception: {
      step: 4,
      title: "Release-related work is retried",
      detail: "The payment may have advanced since the first attempt. Check its current state and the method’s capture capabilities before repeating any action."
    }
  }
];
