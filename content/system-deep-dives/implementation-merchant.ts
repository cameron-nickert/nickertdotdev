import type { ImplementationMap } from "./types";

export const merchantImplementations = {
  "mb-way-bizum": {
    boundaries: [
      {
        stage: 0,
        title: "Bizum checklist",
        detail: "Complete setup opens the checklist. The missing identifier links to the right Business Details form.",
        technology: "React · TypeScript · GraphQL"
      },
      {
        stage: 1,
        title: "Business Details",
        detail: "The shared form saves the business or person record. Payment settings can still show Complete setup.",
        technology: "Relational storage"
      },
      {
        stage: 2,
        title: "Readiness check",
        detail: "A background assessment checks the saved value against the provider’s requirements.",
        technology: "Ruby · background processing"
      },
      {
        stage: 3,
        title: "Provider activation",
        detail: "When the requirement clears, setup can resume activation. The provider can accept it for processing while activation stays pending."
      }
    ],
    runtime: [
      {
        title: "Settings and storage",
        detail: "The checklist reads method status through GraphQL. Business Details owns the saved identifier. A requirements check can mark the form task complete before Payments sees the new value.",
        status: "documented"
      },
      {
        title: "Background assessment",
        detail: "In one test the background check missed the new record and the checklist kept asking for it. In a later run the assessment picked it up and the task cleared.",
        status: "documented"
      },
      {
        title: "Buyer approval and provider result",
        detail: "At an enabled checkout the buyer enters a registered phone number and approves in the app. In a successful payment, the provider reports approval asynchronously and checkout confirms the order.",
        status: "documented"
      },
      {
        title: "Traffic and deployment",
        detail: "The load balancer serving setup traffic, the number of application and worker instances, and the shard layout for merchant records are unverified.",
        status: "unverified"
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
    platformScope: "MB WAY used the existing merchant setup. The additional Business Details task was specific to Bizum.",
    limits: "Both methods reached eligible checkouts. The enhanced Bizum setup was tested under controlled conditions. Its general rollout and final activation in that test were unverified."
  },
  "hold-for-review": {
    boundaries: [
      {
        stage: 0,
        title: "Checkout rule cache",
        detail: "Checkout reads cached rules and loads them from SQL on a miss. The saved match stays with the order.",
        technology: "Rails · SQL"
      },
      {
        stage: 1,
        title: "SQL hold state",
        detail: "SQL stores the fulfillment hold. The merchant can still capture manually while deciding whether to ship.",
        technology: "SQL"
      },
      {
        stage: 2,
        title: "Order search index",
        detail: "Admin searches indexed hold status. The merchant can open the order, see its review history, and release the hold.",
        technology: "Search index · React admin"
      },
      {
        stage: 3,
        title: "Rails capture queue",
        detail: "Final release queues a worker to check the remaining balance before requesting capture from the provider.",
        technology: "Rails background job"
      }
    ],
    runtime: [
      {
        title: "Checkout rule cache",
        detail: "Checkout reads cached merchant rules to avoid loading rule definitions for each payment. SQL holds the source rules and the saved review decision for that order.",
        status: "documented"
      },
      {
        title: "Order search index",
        detail: "The index is a search-optimized copy of selected order fields. Admin filters held orders against it. An asynchronous update can lag the SQL hold record, which governs release.",
        status: "documented"
      },
      {
        title: "Shopify’s published platform stack",
        detail: "Shopify Engineering has described Memcached for key-value storage, Elasticsearch for search, Redis-backed queues for background work, and Rails Active Job for defining jobs. These are historical platform examples.",
        status: "platform"
      },
      {
        title: "Rails capture queue and payment provider",
        detail: "After final release, Rails queues capture work. A worker reloads the unpaid balance and usable authorization before calling the payment provider. Full manual capture leaves nothing to collect.",
        status: "documented"
      },
      {
        title: "Load balancing and deployment",
        detail: "The capture queue adapter and retry schedule, load-balancer placement, worker fleet and database shard layout are unverified for this workflow.",
        status: "unverified"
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
    platformScope: "The workflow reused checkout rule evaluation, fulfillment holds, the order index, and the existing payment provider integration. I implemented the handoff from the original match through final release to capture.",
    limits: "In live test mode, the final release triggered one capture in the two-hold case. General merchant rollout, adoption and financial impact remain unverified."
  }
} satisfies Record<string, ImplementationMap>;
