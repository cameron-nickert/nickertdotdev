import type { SystemDeepDive } from "./types";

export const merchantDeepDives: SystemDeepDive[] = [
  {
    slug: "mb-way-bizum",
    focus: "Merchants needed to complete Bizum-specific requirements in the Shopify Payments setup they already used.",
    contribution: "I implemented eligibility changes and integrated Bizum’s requirements into the shared merchant settings flow.",
    outcome: {
      headline: "MB WAY and Bizum reached checkout",
      detail: "The team introduced MB WAY for eligible buyers in Portugal and Bizum for eligible buyers in Spain. Enhanced Bizum onboarding was still in progress during my work."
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
            narration: "The merchant starts Bizum setup to see which requirements they still need to complete."
          },
          {
            from: "Setup checklist", to: "Merchant", label: "Show the missing requirement", kind: "response",
            narration: "The checklist identifies the missing information and guides the merchant to the relevant settings."
          },
          {
            from: "Merchant", to: "Merchant settings", label: "Save requested business information", kind: "request",
            narration: "The merchant provides the required business information in the existing settings and saves it."
          },
          {
            from: "Merchant settings", to: "Merchant", label: "Confirm the information was saved", kind: "response",
            narration: "Settings confirms the save. Eligibility may still be pending."
          },
          {
            from: "Merchant settings", to: "Eligibility check", label: "New information becomes available", kind: "event",
            narration: "A fresh eligibility check needs the updated information, which may become available after the save succeeds."
          },
          {
            from: "Eligibility check", to: "Setup checklist", label: "Reflect the latest readiness result", kind: "event",
            narration: "The checklist reflects the latest result so the merchant can see whether another step is needed."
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
      headline: "Review workflow tested end to end",
      detail: "The team implemented the workflow and followed held orders through release, payment, and fulfillment in live test mode. Broader rollout and adoption remain unverified."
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
            narration: "A merchant’s rule flags the order. The held order and the reason for review appear in admin."
          },
          {
            from: "Merchant admin", to: "Review hold", label: "Request release after review", kind: "request",
            narration: "After reviewing the order, the merchant can request release if they want it to proceed."
          },
          {
            from: "Review hold", to: "Merchant admin", label: "Show hold as released", kind: "response",
            narration: "The merchant sees that the hold is cleared while payment status remains a separate result."
          },
          {
            from: "Review hold", to: "Payment handling", label: "Consider current payment state", kind: "event",
            narration: "Payment handling considers what has already happened and which capture actions the payment method supports."
          },
          {
            from: "Review hold", to: "Fulfillment", label: "Review no longer blocks fulfillment", kind: "event",
            narration: "Clearing the review hold removes that reason to wait, while other fulfillment requirements still apply."
          },
          {
            from: "Payment handling", to: "Merchant admin", label: "Show current payment status", kind: "event",
            narration: "The merchant can check payment progress alongside the hold status and see which action may still be needed."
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
