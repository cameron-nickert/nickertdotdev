import type { SystemDeepDive } from "./types";

export const merchantDeepDives: SystemDeepDive[] = [
  {
    slug: "mb-way-bizum",
    focus: "A merchant can save the right information and still see setup as incomplete. That gap is where payment eligibility becomes a product problem.",
    constraint:
      "MB WAY in Portugal and Bizum in Spain added familiar ways to pay at checkout. Merchants also needed to know whether they were eligible and how to finish setup. Bizum needed its own checks without making merchants learn a separate setup experience.",
    components: [
      {
        name: "Setup checklist",
        responsibility: "Show what the merchant still needs to do and guide them to the relevant settings.",
        state: "The setup tasks currently presented to the merchant."
      },
      {
        name: "Merchant settings",
        responsibility: "Let the merchant supply the requested information in a familiar place.",
        state: "The business information the merchant has submitted."
      },
      {
        name: "Method eligibility",
        responsibility: "Evaluate the payment method’s requirements against the available information.",
        state: "The result of applying the method’s checks."
      },
      {
        name: "Readiness display",
        responsibility: "Help the merchant understand whether they can proceed or have more to do.",
        state: "The readiness result currently visible in setup."
      }
    ],
    interfaces: [
      { name: "Setup → merchant settings", exchange: "The setup task tells the merchant which information is needed. The editor accepts that information and can confirm the save." },
      { name: "Saved information → eligibility", exchange: "Eligibility uses the information available to the checks. An earlier result can remain visible until reevaluation uses the updated information." },
      { name: "Eligibility → setup status", exchange: "The readiness view needs to convey whether the check has completed and whether the merchant has a next action." }
    ],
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
            narration: "This confirmation tells the merchant the information was saved while eligibility may still be under review."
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
    operation: {
      title: "Completing a Bizum setup requirement",
      steps: [
        {
          label: "Find the missing requirement",
          detail: "The merchant starts setup and uses the checklist to see what information is missing."
        },
        {
          label: "Provide the information",
          detail: "The merchant opens the existing settings page and saves the requested business information."
        },
        {
          label: "Reevaluate eligibility",
          detail: "The intended flow checks eligibility using the submitted information. Testing showed that the check could run before the latest save was available to it."
        },
        {
          label: "Show the next step",
          detail: "The merchant should be able to tell whether setup is complete or whether action is still required."
        }
      ]
    },
    ownership: [
      "I implemented eligibility changes across services and merchant workflows as part of the team’s work on both payment methods.",
      "I integrated Bizum-specific requirements into the existing setup experience and contributed to shared ways to collect business information and evaluate readiness.",
      "I tested the setup journey from checklist to saved information and compared the resulting eligibility status with what the merchant saw."
    ],
    decisions: [
      {
        title: "Reuse familiar settings",
        choice: "We added Bizum requirements to the existing merchant setup experience. A dedicated setup flow would give Bizum more control over its steps and copy.",
        tradeoff: "Reuse keeps the journey familiar and gives future methods a starting point. The shared form still has to surface information that matters for this particular method."
      },
      {
        title: "Distinguish saving from being ready",
        choice: "As a design consideration, a successful save and a readiness result answer two different questions. Reporting readiness immediately makes sense only if the check has the new information.",
        tradeoff: "Waiting for evaluation keeps the status meaningful. It also creates an interval where the interface needs to explain what is happening and whether the merchant must act."
      }
    ],
    edgeCases: [
      {
        title: "The field is there but hard to find",
        response: "Observed in testing. The checklist reached the right settings, but the required field was easy to miss. A useful test is whether a merchant can identify the missing information without already knowing where to look."
      },
      {
        title: "The latest information has not reached the check",
        response: "Observed in testing. A readiness check could run before the latest information was available, leaving setup looking incomplete. A design question is how to distinguish a check in progress from a requirement that still needs action."
      }
    ],
    validation:
      "I walked through the checklist, found and saved the requested information, and compared the resulting eligibility with the status shown to the merchant. That surfaced both the discoverability and readiness gaps.",
    outcome:
      "The team introduced MB WAY and Bizum through Shopify Payments for customers in Portugal and Spain, respectively. Enhanced Bizum onboarding was still in progress during my work.",
    scale: {
      implemented:
        "We reused the merchant setup flow and added Bizum-specific checks. Testing exposed a gap between when the merchant could save information and when eligibility could evaluate it.",
      considerations: [
        {
          name: "Cache placement and invalidation",
          detail: "A display cache could make repeat visits cheaper. Key it by merchant and payment method, and invalidate or refresh it after a relevant change. The saved information and fresh eligibility result would still govern readiness."
        },
        {
          name: "Load balancing",
          detail: "Setup reads could be spread across application instances if those instances share access to the relevant state. Instance selection should have no effect on whether a merchant qualifies for a payment method."
        },
        {
          name: "Asynchronous reevaluation",
          detail: "Background reevaluation could keep setup responsive during bursts of updates. If work falls behind, acknowledge the save and explain that the check is pending so merchants know whether they need to act."
        },
        {
          name: "Sizing and monitoring",
          detail: "Size setup reads and eligibility work separately. Track time from save to a visible readiness result, and compare that with the cache hit rate to see whether faster reads improve the merchant experience."
        }
      ]
    },
    reach: {
      indicators: [
        { value: "2", label: "buyer markets", context: "MB WAY for buyers in Portugal and Bizum for buyers in Spain, subject to Shopify Payments eligibility." },
        { value: "Shared setup", label: "merchant onboarding", context: "Bizum’s method-specific requirements were added to the merchant settings experience already in use." }
      ],
      audience: "Eligible buyers gain a familiar local way to pay. The enhanced Bizum setup work brought method-specific requirements into the merchant settings journey.",
      evidence: "Shopify’s product documentation establishes geographic availability and eligibility. Enhanced Bizum onboarding was still in progress during this work. Merchant counts, payment volumes, and conversion effects are outside the published scope."
    },
    lesson:
      "For the next integration, I’d test discovery, saving, and status together. A valid requirement is useful only when the merchant can find it, complete it, and understand what happens next.",
    discussion: [
      {
        question: "Which parts of partner setup should be reusable?",
        cue: "Share the journey for discovering, providing, and tracking information. Keep the requirements and eligibility decisions specific to what each method needs."
      },
      {
        question: "What should a merchant see between a successful save and a fresh eligibility result?",
        cue: "Acknowledge the save and make the next state clear. Reserve missing-information prompts for cases where the merchant actually needs to act."
      },
      {
        question: "How would you validate a new setup flow across system boundaries?",
        cue: "Track the same change from the checklist to settings, then compare the eligibility result with what the merchant sees. Test what happens when the latest information is delayed."
      }
    ]
  },
  {
    slug: "hold-for-review",
    focus: "An order can need review even when its payment is already in progress. A hold has to pause the right action without getting in the way of routine orders.",
    constraint:
      "Merchants needed to review selected orders while keeping automatic capture available for routine transactions. The review workflow had to account for payment methods with different capture capabilities and make the held order understandable in admin.",
    components: [
      {
        name: "Review decision",
        responsibility: "Determine whether an order matches the merchant’s review rule.",
        state: "Whether the order was selected for review."
      },
      {
        name: "Merchant admin",
        responsibility: "Help merchants find held orders, understand why they are waiting, and take the next action.",
        state: "The hold and actions visible to the merchant."
      },
      {
        name: "Payment handling",
        responsibility: "Respect the payment method’s capture capabilities and the payment’s existing state.",
        state: "Whether the payment is authorized or captured."
      },
      {
        name: "Fulfillment",
        responsibility: "Keep the review hold distinct from payment progress and account for whether it still blocks fulfillment.",
        state: "Whether the review hold remains in effect."
      }
    ],
    interfaces: [
      { name: "Review decision → hold", exchange: "A matching order enters review, and the resulting hold gives fulfillment a reason to wait. The merchant can see and act on that hold." },
      { name: "Merchant → release", exchange: "The merchant acts on the review hold. The result of that action describes the hold state." },
      { name: "Release → payment and fulfillment", exchange: "Payment handling considers the method and its current payment state. Fulfillment evaluates whether anything still blocks the order." }
    ],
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
            narration: "The merchant can find the held order in admin and understand why it needs review."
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
    operation: {
      title: "Reviewing and releasing a flagged order",
      steps: [
        {
          label: "Select the order for review",
          detail: "An order matches the merchant’s review rule. The workflow applies the hold and makes it visible."
        },
        {
          label: "Inspect the order",
          detail: "The merchant finds the held order and understands why it is waiting before deciding how to proceed."
        },
        {
          label: "Release the review hold",
          detail: "If the merchant decides to proceed, the review hold is released."
        },
        {
          label: "Check the downstream state",
          detail: "Payment handling respects the method and current payment state. Fulfillment can proceed when the review hold no longer blocks it and its ordinary requirements are met."
        }
      ]
    },
    ownership: [
      "I championed the workflow and integrated merchant-defined review decisions into payment and order handling.",
      "I implemented parts of hold and release, accounting for capture differences and retried lifecycle events.",
      "I contributed to order visibility, review controls, settings, and notifications in merchant admin and took part in live validation."
    ],
    decisions: [
      {
        title: "Use the established payment lifecycle",
        choice: "We kept new logic focused on applying and releasing the review hold and reused established payment flows. A dedicated payment recovery path would have given the review workflow more control over its own behavior.",
        tradeoff: "Reuse left fewer paths to maintain and validate. The hold workflow still had to account for the payment’s current state and the method’s capabilities."
      },
      {
        title: "Explain the hold separately from payment",
        choice: "As a design consideration, show what the merchant can do about the hold separately from the payment status. One combined status would take less space.",
        tradeoff: "Separate states are clearer when release and payment progress differ. The interface then needs to translate both states into a clear next action."
      }
    ],
    edgeCases: [
      {
        title: "The payment method behaves differently",
        response: "A known constraint. Authorization and capture are different states, and some methods vary in whether they support separate capture. Release should respect the state already reached instead of assuming every payment starts from the same point."
      },
      {
        title: "A lifecycle event is retried",
        response: "A design concern I worked on. Repeated processing needs to account for the existing review and payment states. I’d validate the effect of retrying after one part of the workflow has already advanced."
      }
    ],
    validation:
      "In live testing, we followed the review decision through the merchant’s view of a held order, then checked payment and fulfillment after release.",
    outcome:
      "The team implemented the review workflow and validated it end to end in live testing.",
    scale: {
      implemented:
        "We reused established payment handling and kept the new work focused on applying and releasing the hold. Live testing followed the review decision through to visible order, payment, and fulfillment outcomes.",
      considerations: [
        {
          name: "Cache placement and invalidation",
          detail: "A merchant’s held-order list could use cached or indexed reads. Release and payment actions would still need authoritative state, and the display would need to refresh after a change to avoid showing an outdated hold."
        },
        {
          name: "Load balancing",
          detail: "Review requests could be distributed across application instances that read shared order and hold state. Keep instance selection separate from review policy and payment handling so the same order is treated consistently."
        },
        {
          name: "Asynchronous work and isolation",
          detail: "Separate capacity for work that follows release could keep the merchant interface responsive during traffic spikes. Bound retries and check the current payment state before acting so delayed work respects changes made in the meantime."
        },
        {
          name: "Sizing and monitoring",
          detail: "Estimate routine order traffic, held-order reads, and release bursts separately. Track both the time to reflect the release in admin and the time to reach a payment outcome."
        }
      ]
    },
    reach: {
      indicators: [
        { value: "2", label: "downstream workflows", context: "Payment handling and fulfillment were both checked after the merchant released the hold." },
        { value: "End to end", label: "validation scope", context: "Live testing followed the merchant’s review decision through the held order, release, and downstream checks." }
      ],
      audience: "The workflow was designed for merchants who need to review selected orders while automatic capture remains available for routine transactions.",
      evidence: "The evidence covers implementation and live validation. General availability, merchant adoption, and payment volume are outside the published scope."
    },
    lesson:
      "I’d start with the merchant decision and trace it through each state it affects. That makes it easier to see which recovery behavior already exists and where a change actually belongs.",
    discussion: [
      {
        question: "Why model a review hold separately from payment status?",
        cue: "The hold answers whether review is still blocking fulfillment. Payment status answers whether funds are authorized or collected. Each state can change independently."
      },
      {
        question: "When should a workflow add its own recovery path?",
        cue: "Start by checking whether the established path already handles the payment states and failure cases. A separate path needs a clear responsibility that justifies the extra maintenance."
      },
      {
        question: "What makes a held order actionable in merchant admin?",
        cue: "The merchant can find the order, understand why it is held, and see what they can do. The result of releasing the hold should also be distinguishable from the payment result."
      }
    ]
  }
];
