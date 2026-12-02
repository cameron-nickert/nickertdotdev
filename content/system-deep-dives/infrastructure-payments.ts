import type { InfrastructureMap } from "./types";

export const paymentInfrastructure = {
  "payment-methods-rollout-refund-api-ppp": {
    stages: [
      {
        name: "Merchant order tools",
        detail: "Start a refund against an existing payment.",
        next: "Refund request"
      },
      {
        name: "Shared Refund API",
        detail: "Validate the amount and record the refund attempt.",
        technology: "Ruby on Rails · Active Record",
        next: "HTTP request"
      },
      {
        name: "Payments app",
        detail: "Acknowledge receipt and process the refund.",
        technology: "Shopify Payments Apps API",
        next: "GraphQL result callback"
      },
      {
        name: "Refund and order status",
        detail: "Apply the provider outcome and update the merchant view."
      }
    ],
    layers: [
      {
        kind: "traffic", stage: 1,
        known: "The shared API handled the eligible refund path through a phased rollout.",
        unknown: "Ingress, load-balancer product, replica count, and region layout.",
        option: {
          name: "Load balancer → stateless API replicas",
          detail: "Any replica can retry using the same durable refund identity and progress."
        }
      },
      {
        kind: "cache", stage: 1,
        known: "Current refund state governs what callers can show.",
        unknown: "Cache placement, hit rate, and whether Redis or Memcached was used.",
        option: {
          name: "Memcached for provider capabilities",
          detail: "Cache stable capability lookups with a short TTL. Read refund status from durable state."
        }
      },
      {
        kind: "data", stage: 1,
        known: "Refund attempts use a relational record tied to the original charge. MySQL is in the project stack.",
        unknown: "Database replica topology, physical placement, and project-specific sharding.",
        option: {
          name: "MySQL with charge-based sharding if needed",
          detail: "Keep each charge and its refunds on one shard and validate the refundable balance transactionally."
        }
      },
      {
        kind: "events", stage: 3,
        known: "Provider results arrive asynchronously and Rails jobs handle background retries. Kafka is in the project stack.",
        unknown: "Kafka placement in this workflow, partitioning, and job transport.",
        option: {
          name: "Kafka for downstream status updates",
          detail: "Use an outbox for committed refund changes. Key by charge and deduplicate in consumers."
        }
      }
    ]
  },
  "shopify-payments-card-present-gateway": {
    stages: [
      {
        name: "Register and card reader",
        detail: "Start or continue the same checkout payment.",
        technology: "Shopify POS · EMV card interaction",
        next: "Start or continue"
      },
      {
        name: "Card-present gateway",
        detail: "Coordinate the payment through the chosen provider client.",
        technology: "Ruby on Rails · HTTP",
        next: "Provider request"
      },
      {
        name: "Payment processor",
        detail: "Return a requested shopper action or a payment outcome.",
        next: "Action or outcome"
      },
      {
        name: "Result mapping → POS",
        detail: "Translate the processor response into what the register can show.",
        technology: "Structured HTTP response"
      }
    ],
    layers: [
      {
        kind: "traffic", stage: 1,
        known: "The gateway uses a common HTTP interface across provider clients.",
        unknown: "Load-balancer product, server count, and regional deployment.",
        option: {
          name: "Load balancer → stateless gateway replicas",
          detail: "A continuation can hit any replica. Load the active payment and its chosen provider from durable state."
        }
      },
      {
        kind: "cache", stage: 1,
        known: "Continuation follows the existing payment and its selected provider.",
        unknown: "Cache placement, invalidation policy, and whether Redis or Memcached was used.",
        option: {
          name: "Redis for provider configuration",
          detail: "Cache stable routing capabilities for new payments. Read active payment state from the primary store."
        }
      },
      {
        kind: "data", stage: 1,
        known: "The payments platform keeps a durable relational record for the active payment.",
        unknown: "Database engine, replica topology, and whether payment data is sharded.",
        option: {
          name: "Relational primary with payment-key routing",
          detail: "If sharding is needed, route by a stable payment key and keep each payment's lifecycle on one shard."
        }
      },
      {
        kind: "events", stage: 3,
        known: "Checkout receives the next buyer action through the gateway response.",
        unknown: "Whether Kafka or another broker was used for follow-up work.",
        option: {
          name: "Kafka for telemetry and deferred work",
          detail: "Emit after persisting state. Keep the cashier's next action on the synchronous response path."
        }
      }
    ]
  }
} satisfies Record<string, InfrastructureMap>;
