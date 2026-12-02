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
        option: {
          name: "Load balancer → stateless API replicas",
          detail: "Any replica can retry using the same durable refund identity and progress."
        }
      },
      {
        kind: "cache", stage: 1,
        option: {
          name: "Memcached for provider capabilities",
          detail: "Cache stable capability lookups with a short TTL. Read refund status from durable state."
        }
      },
      {
        kind: "data", stage: 1,
        known: "A durable relational record ties each refund to the original charge.",
        option: {
          name: "Charge-local SQL sharding if needed",
          detail: "Keep each charge and its refunds on one shard and validate the refundable balance transactionally."
        }
      },
      {
        kind: "events", stage: 3,
        known: "Rails jobs handle refund retries. Kafka supports surrounding order updates. The payment app reports the refund outcome separately.",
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
        name: "POS result mapping",
        detail: "Translate the processor response into what the register can show.",
        technology: "Structured HTTP response"
      }
    ],
    layers: [
      {
        kind: "traffic", stage: 1,
        option: {
          name: "Load balancer → stateless gateway replicas",
          detail: "A continuation can hit any replica. Load the active payment and its chosen provider from durable state."
        }
      },
      {
        kind: "cache", stage: 1,
        option: {
          name: "Redis for provider configuration",
          detail: "Cache stable routing capabilities for new payments. Read active payment state from the primary store."
        }
      },
      {
        kind: "data", stage: 1,
        known: "The charge stores the active payment state and chosen processor.",
        option: {
          name: "Relational primary with payment-key routing",
          detail: "If sharding is needed, route by a stable payment key and keep each payment's lifecycle on one shard."
        }
      },
      {
        kind: "events", stage: 3,
        known: "POS receives the result over HTTP. Order completion can run asynchronously.",
        option: {
          name: "Kafka for telemetry and deferred work",
          detail: "Emit after persisting state. Keep the cashier's next action on the synchronous response path."
        }
      }
    ]
  }
} satisfies Record<string, InfrastructureMap>;
