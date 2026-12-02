import { useId, useState } from "react";
import type { SystemTopology } from "@/content/system-deep-dives/topology";
import type { ImplementationMap, InfrastructureMap } from "@/content/system-deep-dives/types";
import styles from "./infrastructure-diagram.module.css";

type Props = {
  graph: SystemTopology;
  diagram: InfrastructureMap;
  implementation: ImplementationMap;
  showScaleOptions: boolean;
};

const runtimeStatus = {
  documented: "Documented",
  platform: "Platform context",
  unverified: "Deployment unverified"
};

const componentTypes = {
  client: "Client",
  service: "Service",
  worker: "Worker",
  store: "Data store",
  cache: "Cache",
  index: "Search index",
  external: "External dependency",
  queue: "Queue"
};

const symbols = {
  client: <><rect x="2" y="3.5" width="20" height="14" rx="1.5" /><path d="M12 17.5v3M7 21h10" /></>,
  service: <><rect x="2" y="3" width="20" height="7.5" rx="1.5" /><rect x="2" y="13.5" width="20" height="7.5" rx="1.5" /><path d="M5.5 6.8h2m-2 10.5h2m8-10.5h3m-3 10.5h3" /></>,
  worker: <><path d="m10 2-.6 2.5-1.7.9L5 4.6 2.8 8.4l2 1.9v2.9l-2 1.9L5 19l2.7-.8 1.7 1L10 22h4l.6-2.8 1.7-1 2.7.8 2.2-3.9-2-1.9v-2.9l2-1.9L19 4.6l-2.7.8-1.7-.9L14 2z" /><circle cx="12" cy="12" r="3.3" /></>,
  store: <><ellipse cx="12" cy="5.1" rx="8.8" ry="3.2" /><path d="M3.2 5.1v13.7c0 4.3 17.6 4.3 17.6 0V5.1M3.2 12c0 4.3 17.6 4.3 17.6 0" /></>,
  cache: <><ellipse cx="11" cy="5.1" rx="8" ry="3.2" /><path d="M3 5.1v13.2c0 2 3.7 3.4 8 3.4M19 5.1v4M3 12c0 1.9 3.6 3.3 7.8 3.3m6.7-4.2-3.8 6h4l-1.3 5.3 5.8-8h-4.4l1.3-3.3" /></>,
  index: <><path d="M10 21H3V3h12l3 3v4M6 7h6m-6 4h4" /><circle cx="15" cy="15" r="4.5" /><path d="m18.3 18.3 3.7 3.7" /></>,
  external: <path d="M6.3 18.8a4.8 4.8 0 0 1-.5-9.6 6.7 6.7 0 0 1 12.6-.9 5.3 5.3 0 0 1-.6 10.5Z" />,
  queue: <><rect x="2" y="6" width="6" height="12" rx="1.3" /><rect x="10" y="6" width="4" height="12" rx="1" /><path d="M18 6v12m4-12v12" /></>
};

function TopologyView({ graph }: { graph: SystemTopology }) {
  const prefix = useId().replace(/:/g, "");
  const [fit, setFit] = useState(false);
  const hasAsync = graph.edges.some(edge => edge.kind === "async");
  const names = new Map(graph.nodes.map(node => [node.id, node.label]));

  return (
    <figure className={styles.figure}>
      <figcaption className={styles.caption}>
        <h3 id={`${prefix}-title`}>{graph.title}</h3>
        <p>{graph.caption}</p>
      </figcaption>
      <div className={styles.toolbar}>
        <ul className={styles.legend} aria-label="Connection types">
          <li><i aria-hidden="true" />Direct call</li>
          {hasAsync && <li><i className={styles.asyncSwatch} aria-hidden="true" />Asynchronous</li>}
        </ul>
        <button className={styles.fit} type="button" aria-pressed={fit} aria-controls={`${prefix}-graph`} onClick={() => setFit(!fit)}>Fit to width</button>
        {!fit && <p className={styles.panHint}>Scroll diagram horizontally <span aria-hidden="true">↔</span></p>}
      </div>
      <div className={styles.viewport} role="region" aria-label="Architecture drawing" tabIndex={0} data-fit={fit} id={`${prefix}-graph`}>
        <svg className={styles.graph} viewBox={`0 0 ${graph.width} ${graph.height}`} role="img" aria-labelledby={`${prefix}-title`} aria-describedby={`${prefix}-desc`}>
          <desc id={`${prefix}-desc`}>Directional connections between system components. Expand “Components and connections” below for the text version.</desc>
          <defs>
            {(["call", "async"] as const).map(kind => (
              <marker key={kind} id={`${prefix}-${kind}`} viewBox="0 0 10 10" refX="9.6" refY="5" markerUnits="userSpaceOnUse" markerWidth="11" markerHeight="11" orient="auto">
                <path className={kind === "async" ? styles.asyncHead : styles.callHead} d="M0 0 10 5 0 10 2.5 5Z" />
              </marker>
            ))}
          </defs>
          {graph.boundaries.map(boundary => (
            <g key={boundary.id} className={styles.boundary}>
              <rect x={boundary.x} y={boundary.y} width={boundary.width} height={boundary.height} rx="8" />
              <text x={boundary.x + 12} y={boundary.y + 19}>{boundary.label}</text>
            </g>
          ))}
          {graph.edges.map((edge, index) => (
            <polyline key={index} className={styles.wire} data-kind={edge.kind} points={edge.points.map(point => point.join(",")).join(" ")} markerEnd={`url(#${prefix}-${edge.kind})`} />
          ))}
          {graph.nodes.map(node => (
            <g key={node.id} transform={`translate(${node.x + node.width / 2} ${node.y + node.height / 2})`} className={styles.node}>
              <rect className={styles.box} x={-node.width / 2} y={-node.height / 2} width={node.width} height={node.height} rx="5" />
              <svg x="-14" y="-34" width="28" height="28" viewBox="0 0 24 24" className={styles.icon}>{symbols[node.kind]}</svg>
              <text y="13" className={styles.nodeTitle}>{node.label}</text>
              <text y="32" className={styles.nodeDetail}>{node.detail}</text>
            </g>
          ))}
          {graph.edges.map((edge, index) => (
            <text key={index} x={edge.labelX} y={edge.labelY} className={styles.edgeLabel} data-kind={edge.kind} textAnchor="middle" dominantBaseline="central">{edge.label}</text>
          ))}
        </svg>
      </div>
      <details className={styles.transcript}>
        <summary>Components and connections</summary>
        {graph.boundaries.map(boundary => (
          <section className={styles.transcriptGroup} key={boundary.id}>
            <h4>{boundary.label}</h4>
            <dl className={styles.notesGrid}>
              {graph.nodes.filter(node =>
                node.x >= boundary.x && node.x + node.width <= boundary.x + boundary.width &&
                node.y >= boundary.y && node.y + node.height <= boundary.y + boundary.height
              ).map(node => (
                <div key={node.id}>
                  <dt>{node.label} · {componentTypes[node.kind]}</dt>
                  <dd>{node.detail}</dd>
                  {graph.edges.filter(edge => edge.from === node.id).map((edge, index) => (
                    <dd key={index} className={styles.connection}>
                      <span aria-hidden="true">→ </span>{names.get(edge.to)} · {edge.label}{edge.kind === "async" ? " (asynchronous)" : ""}
                    </dd>
                  ))}
                </div>
              ))}
            </dl>
          </section>
        ))}
      </details>
    </figure>
  );
}

export default function InfrastructureDiagram({ graph, diagram, implementation, showScaleOptions }: Props) {
  return (
    <div className={styles.diagram}>
      <TopologyView graph={graph} />
      {showScaleOptions && (
        <section className={styles.options} aria-label="Hypothetical scale options">
          <h3>Hypothetical scale options</h3>
          <dl className={styles.notesGrid}>
            {diagram.layers.map(layer => (
              <div key={layer.kind}>
                <dt>{layer.option.name}</dt>
                <dd className={styles.status}>{diagram.stages[layer.stage].name}</dd>
                <dd>{layer.option.detail}</dd>
              </div>
            ))}
          </dl>
        </section>
      )}
      <details className={styles.notes}>
        <summary>Implementation and dependencies</summary>
        <h4>Component responsibilities</h4>
        <dl className={styles.notesGrid}>
          {implementation.boundaries.map(boundary => (
            <div key={boundary.title}>
              <dt>{boundary.title}</dt>
              {boundary.technology && <dd className={styles.status}>{boundary.technology}</dd>}
              <dd>{boundary.detail}</dd>
            </div>
          ))}
        </dl>
        <h4>Runtime and dependencies</h4>
        <dl className={styles.notesGrid}>
          {implementation.runtime.map(({ title, detail, status }) => (
            <div key={title}>
              <dt>{title}</dt>
              <dd className={styles.status}>{runtimeStatus[status]}</dd>
              <dd>{detail}</dd>
            </div>
          ))}
        </dl>
        <h4>Implementation choices</h4>
        <dl className={styles.notesGrid}>
          {implementation.decisions.map(({ title, detail }) => (
            <div key={title}><dt>{title}</dt><dd>{detail}</dd></div>
          ))}
          <div><dt>Platform scope</dt><dd>{implementation.platformScope}</dd></div>
          <div><dt>Evidence limits</dt><dd>{implementation.limits}</dd></div>
        </dl>
        <details className={styles.reference}>
          <summary>Shopify deployment reference · load balancers and MySQL shards</summary>
          <p>Shopify’s 2021 shop-web request path ran from a shop-aware load balancer to an application pod and MySQL shard. Payment service routing, replicas, shard assignments, and fleet sizes are unverified for this project.</p>
          <p className={styles.links}>
            <a href="https://shopify.engineering/mysql-database-shard-balancing-terabyte-scale">Load balancing and shards</a>
            <a href="https://shopify.engineering/five-common-data-stores-usage">Search and cache technologies</a>
            <a href="https://shopify.engineering/high-availability-background-jobs">Rails jobs and workers</a>
            <a href="https://shopify.engineering/e-commerce-at-scale-inside-shopifys-tech-stack">Published Shopify stack</a>
          </p>
        </details>
      </details>
    </div>
  );
}
