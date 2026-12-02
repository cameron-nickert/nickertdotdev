import type { InfrastructureMap } from "./types";

export const merchantInfrastructure = {
  "mb-way-bizum": {
    stages: [
      {
        name: "Merchant setup",
        detail: "The Bizum checklist points to missing business information.",
        technology: "React · TypeScript · GraphQL",
        next: "Setup requirement"
      },
      {
        name: "Business settings",
        detail: "The merchant saves the requested information in the shared form.",
        next: "Saved business information"
      },
      {
        name: "Eligibility check",
        detail: "Background reevaluation uses the latest available information.",
        technology: "Ruby payments backend",
        next: "Readiness result"
      },
      {
        name: "Readiness display",
        detail: "The checklist shows whether the merchant has another step."
      }
    ],
    layers: [
      {
        kind: "traffic",
        stage: 0,
        known: "The setup checklist reads status through GraphQL.",
        unknown: "Ingress, load balancer, instance count, and regional layout are unknown.",
        option: {
          name: "Load balancer + stateless API replicas",
          detail: "Spread checklist traffic across replicas that share access to merchant state."
        }
      },
      {
        kind: "cache",
        stage: 3,
        known: "Testing observed a delay between saving and readiness changing.",
        unknown: "Cache placement, hit rate, and use of Memcached or Redis are unknown.",
        option: {
          name: "Memcached for checklist reads",
          detail: "Key by merchant and method. Invalidate on readiness updates. Use fresh state for eligibility."
        }
      },
      {
        kind: "data",
        stage: 1,
        known: "Business information is saved before eligibility reevaluates it.",
        unknown: "Database engine, read replicas, and shard layout are unknown.",
        option: {
          name: "Relational store with merchant partitioning",
          detail: "Keep a versioned record in SQL. Consider merchant-keyed shards only if write volume warrants them."
        }
      },
      {
        kind: "events",
        stage: 2,
        known: "Eligibility refresh can complete asynchronously after a successful save.",
        unknown: "The worker transport and use of Kafka are unknown.",
        option: {
          name: "Kafka for change notifications",
          detail: "Key events by merchant. Carry a record version so a late refresh cannot replace a newer result."
        }
      }
    ]
  },
  "hold-for-review": {
    stages: [
      {
        name: "Review rule",
        detail: "Evaluate the merchant's rule while processing the payment.",
        technology: "Ruby backend",
        next: "Review decision"
      },
      {
        name: "Review hold",
        detail: "Keep the order waiting for the merchant's review.",
        next: "Held order"
      },
      {
        name: "Merchant admin",
        detail: "Show the held order and let the merchant release it.",
        technology: "React · TypeScript",
        next: "Release and follow-up"
      },
      {
        name: "Payment and fulfillment",
        detail: "Release clears the review block. Collection checks current payment state.",
        technology: "Rails background job for collection"
      }
    ],
    layers: [
      {
        kind: "traffic",
        stage: 0,
        known: "The review-rule decision runs during payment processing.",
        unknown: "Load balancing, worker and API fleet size, and regional layout are unknown.",
        option: {
          name: "Load balancer + stateless request handlers",
          detail: "Spread requests across instances. Depend on durable hold and payment state when retrying."
        }
      },
      {
        kind: "cache",
        stage: 2,
        known: "The held-order list reads a search projection that updates asynchronously.",
        unknown: "Any additional display cache and its technology are unknown.",
        option: {
          name: "Memcached for held-order list reads",
          detail: "Use a short TTL and invalidate on hold changes. Resolve release against authoritative state."
        }
      },
      {
        kind: "data",
        stage: 1,
        known: "Fulfillment records hold review status. Payment records retain capture state.",
        unknown: "Database engines, replication, and sharding are unknown.",
        option: {
          name: "Transactional store for hold changes",
          detail: "Use SQL for hold transitions. Consider merchant-keyed shards if traffic warrants them."
        }
      },
      {
        kind: "events",
        stage: 3,
        known: "Release commits before a Rails job checks whether collection can continue.",
        unknown: "The job backend and use of Kafka are unknown.",
        option: {
          name: "Kafka for release notifications",
          detail: "Publish after commit through an outbox. Deduplicate work and reread payment state before capture."
        }
      }
    ]
  }
} satisfies Record<"mb-way-bizum" | "hold-for-review", InfrastructureMap>;
