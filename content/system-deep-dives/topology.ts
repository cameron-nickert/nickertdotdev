type Bounds = { x: number; y: number; width: number; height: number };
type Point = [number, number];
type NodeKind = "client" | "service" | "worker" | "store" | "cache" | "index" | "external" | "queue";

export type SystemTopology = {
  title: string;
  caption: string;
  width: number;
  height: number;
  boundaries: (Bounds & { id: string; label: string })[];
  nodes: (Bounds & { id: string; kind: NodeKind; label: string; detail: string })[];
  edges: {
    from: string;
    to: string;
    label: string;
    kind: "call" | "async";
    points: Point[];
    labelX: number;
    labelY: number;
  }[];
};

function boundary(id: string, label: string, x: number, y: number, width: number, height: number) {
  return { id, label, x, y, width, height };
}

function node(id: string, kind: NodeKind, label: string, detail: string, x: number, y: number) {
  return { id, kind, label, detail, x, y, width: 220, height: 88 };
}

function edge(
  from: string, to: string, label: string, kind: "call" | "async",
  points: Point[], labelX: number, labelY: number
) {
  return { from, to, label, kind, points, labelX, labelY };
}

const bizum: SystemTopology = {
  title: "Bizum merchant activation",
  caption: "Saving the identifier and clearing the requirement happen separately. Once the check clears, setup can request activation. The provider accepted the request for processing in the observed test.",
  width: 1110, height: 429,
  boundaries: [
    boundary("admin", "Shopify admin", 16, 12, 276, 356),
    boundary("payments", "Shopify Payments", 416, 12, 276, 356),
    boundary("provider", "External provider", 818, 12, 276, 173),
    boundary("business-data", "Shared business data", 818, 211, 276, 157)
  ],
  nodes: [
    node("checklist", "client", "Bizum checklist", "React · payment settings", 44, 65),
    node("setup", "service", "Method setup", "Requirements and activation", 444, 65),
    node("provider", "external", "Activation provider", "Accepts activation requests", 846, 65),
    node("form", "service", "Business Details", "Shared form and save handler", 44, 258),
    node("assessment", "worker", "Readiness assessment", "Ruby background processing", 444, 258),
    node("record", "store", "Business record", "Saved business or person ID", 846, 258)
  ],
  edges: [
    edge("checklist", "setup", "Query status · GraphQL", "call", [[264, 109], [444, 109]], 354, 94),
    edge("setup", "provider", "Request activation", "call", [[664, 109], [846, 109]], 755, 94),
    edge("checklist", "form", "Open form", "call", [[154, 153], [154, 258]], 205, 203),
    edge("form", "record", "Save identifier", "call", [[154, 346], [154, 405], [956, 405], [956, 346]], 554, 390),
    edge("assessment", "record", "Read saved ID", "call", [[664, 302], [846, 302]], 755, 287),
    edge("assessment", "setup", "Update readiness", "async", [[554, 258], [554, 153]], 623, 204)
  ]
};

const refunds: SystemTopology = {
  title: "Third-party refund processing",
  caption: "A retry reuses the recorded refund ID. An HTTP 201 acknowledges receipt. The app can report the financial outcome through GraphQL even before the original HTTP call returns.",
  width: 1110, height: 531,
  boundaries: [
    boundary("orders", "Order management", 16, 12, 276, 503),
    boundary("payments", "Shared Payments API", 416, 12, 276, 355),
    boundary("app", "External payments app", 818, 12, 276, 173),
    boundary("jobs", "Payments background jobs", 818, 212, 276, 155)
  ],
  nodes: [
    node("order-tools", "client", "Merchant order tools", "Refund a previous payment", 44, 65),
    node("refund-api", "service", "Refund handler", "Rails · validates the amount", 444, 65),
    node("app", "external", "Payments app", "Processes the refund", 846, 65),
    node("accounting", "worker", "Order accounting job", "Checks the adjustment owed", 44, 258),
    node("refund", "store", "Refund records", "Charge · refund ID · outcome", 444, 258),
    node("retry", "worker", "Delivery retry job", "Reopens the original refund", 846, 258),
    node("orders", "store", "Order balance", "SQL · order adjustments", 44, 409)
  ],
  edges: [
    edge("order-tools", "refund-api", "Request refund", "call", [[264, 109], [444, 109]], 354, 94),
    edge("refund-api", "app", "Send refund · HTTP", "call", [[664, 88], [846, 88]], 755, 74),
    edge("app", "refund-api", "Result · GraphQL", "async", [[846, 136], [664, 136]], 755, 122),
    edge("refund-api", "refund", "Save ID and state", "call", [[554, 153], [554, 258]], 622, 202),
    edge("refund-api", "accounting", "Reconcile outcome", "async", [[482, 153], [482, 207], [154, 207], [154, 258]], 331, 192),
    edge("accounting", "refund", "Read transaction", "call", [[264, 302], [444, 302]], 354, 287),
    edge("accounting", "orders", "Post adjustment", "call", [[154, 346], [154, 409]], 220, 377),
    edge("retry", "refund", "Read original ID", "call", [[846, 302], [664, 302]], 755, 287),
    edge("retry", "app", "Retry with same ID", "call", [[1041, 258], [1041, 153]], 969, 198)
  ]
};

const cardPresent: SystemTopology = {
  title: "Card-present payment gateway",
  caption: "A PIN challenge pauses the sale. POS continues with the original payment reference, and the gateway uses the stored processor route. Checkout can complete the order separately once the payment outcome is known.",
  width: 1110, height: 395,
  boundaries: [
    boundary("pos", "Point of sale", 16, 12, 276, 365),
    boundary("payments", "Shopify Payments", 416, 12, 276, 365),
    boundary("adapter", "Shopify provider integration", 818, 12, 276, 161),
    boundary("network", "External processor", 818, 231, 276, 146)
  ],
  nodes: [
    node("pos", "client", "POS register", "Register UI · payment reference", 44, 65),
    node("gateway", "service", "Card-present gateway", "Rails · start and continuation", 444, 65),
    node("client", "service", "Provider client", "Processor-specific requests", 846, 65),
    node("reader", "client", "Card reader", "Physical card and PIN entry", 44, 270),
    node("charge", "store", "Charge records", "Route · buyer action · outcome", 444, 270),
    node("processor", "external", "Payment processor", "Authorization decision", 846, 270)
  ],
  edges: [
    edge("reader", "pos", "Reader interaction", "call", [[154, 270], [154, 153]], 226, 206),
    edge("pos", "gateway", "Start or continue", "call", [[264, 88], [444, 88]], 354, 74),
    edge("gateway", "pos", "Action or result · HTTP", "call", [[444, 136], [264, 136]], 354, 122),
    edge("gateway", "charge", "Read / write charge", "call", [[554, 153], [554, 270]], 627, 211),
    edge("gateway", "client", "Call chosen client", "call", [[664, 88], [846, 88]], 755, 74),
    edge("client", "gateway", "Result to map", "call", [[846, 136], [664, 136]], 755, 122),
    edge("client", "processor", "Authorize", "call", [[982, 153], [982, 270]], 936, 195),
    edge("processor", "client", "Decision", "call", [[1018, 270], [1018, 153]], 1063, 210)
  ]
};

const holdForReview: SystemTopology = {
  title: "Order review and deferred capture",
  caption: "SQL holds the review decision and fulfillment hold. Search can lag that record. After the last review hold clears, capture work checks the unpaid balance and usable authorization before contacting the provider.",
  width: 1110, height: 550,
  boundaries: [
    boundary("checkout", "Shopify Checkout", 16, 12, 276, 355),
    boundary("orders", "Order and fulfillment", 416, 12, 276, 355),
    boundary("admin", "Merchant admin and search", 818, 12, 276, 355),
    boundary("provider", "External payment provider", 16, 396, 276, 138),
    boundary("payments", "Payments background jobs", 416, 396, 678, 138)
  ],
  nodes: [
    node("rules", "cache", "Rule cache", "Merchant review rules", 44, 65),
    node("records", "store", "SQL records", "Rules · saved match · holds", 444, 65),
    node("index", "index", "Order search index", "Searchable hold status", 846, 65),
    node("checkout", "service", "Checkout rule check", "Evaluates the payment", 44, 258),
    node("holds", "service", "Fulfillment holds", "Apply or release a review hold", 444, 258),
    node("admin", "client", "Merchant admin", "React · order review", 846, 258),
    node("provider", "external", "Payment provider", "Captures authorized funds", 44, 431),
    node("worker", "worker", "Capture worker", "Balance and authorization", 444, 431),
    node("queue", "queue", "Capture queue", "Rails background jobs", 846, 431)
  ],
  edges: [
    edge("checkout", "rules", "Read rules", "call", [[154, 258], [154, 153]], 105, 206),
    edge("checkout", "records", "Read rules on miss", "call", [[239, 258], [239, 206], [481, 206], [481, 153]], 354, 191),
    edge("checkout", "holds", "Apply rule match", "call", [[264, 302], [444, 302]], 354, 287),
    edge("holds", "records", "Save hold state", "call", [[554, 258], [554, 153]], 620, 206),
    edge("records", "index", "Index hold status", "async", [[664, 109], [846, 109]], 755, 94),
    edge("admin", "index", "Find held orders", "call", [[956, 258], [956, 153]], 1022, 206),
    edge("admin", "holds", "Release hold", "call", [[846, 302], [664, 302]], 755, 287),
    edge("holds", "queue", "Queue on final release", "async", [[554, 346], [554, 379], [956, 379], [956, 431]], 755, 364),
    edge("queue", "worker", "Dispatch job", "async", [[846, 475], [664, 475]], 755, 460),
    edge("worker", "provider", "Request capture", "call", [[444, 475], [264, 475]], 354, 460)
  ]
};

export const systemTopologies: Record<string, SystemTopology> = {
  "mb-way-bizum": bizum,
  "hold-for-review": holdForReview,
  "payment-methods-rollout-refund-api-ppp": refunds,
  "shopify-payments-card-present-gateway": cardPresent
};
